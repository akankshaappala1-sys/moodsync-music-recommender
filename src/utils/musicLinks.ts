import type { SongRecommendation } from '../types/mood';

export function buildYouTubeSearchUrl(title: string, artist: string): string {
  const query = encodeURIComponent(`${title} ${artist}`.trim());
  return `https://www.youtube.com/results?search_query=${query}`;
}

export function buildSpotifySearchUrl(title: string, artist: string): string {
  const query = encodeURIComponent(`${title} ${artist}`.trim());
  return `https://open.spotify.com/search/${query}`;
}

export function buildSongId(song: Pick<SongRecommendation, 'title' | 'artist'>): string {
  return `${song.title.toLowerCase().trim()}::${song.artist.toLowerCase().trim()}`;
}

export function formatPlaylistAsText(
  songs: SongRecommendation[],
  heading?: string
): string {
  const lines: string[] = [];
  if (heading) {
    lines.push(heading);
    lines.push('='.repeat(Math.min(heading.length, 48)));
    lines.push('');
  }
  songs.forEach((song, index) => {
    const num = String(index + 1).padStart(2, '0');
    lines.push(`${num}. ${song.title} — ${song.artist}`);
    lines.push(`    ${song.genre} · ${song.language}`);
    lines.push(`    ${song.reason}`);
    lines.push('');
  });
  return lines.join('\n').trim();
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatPlaylistAsCsv(songs: SongRecommendation[]): string {
  const headers = ['Index', 'Title', 'Artist', 'Genre', 'Language', 'Reason', 'YouTube Search', 'Spotify Search'];
  const rows = songs.map((song, idx) => [
    String(idx + 1),
    escapeCsvCell(song.title),
    escapeCsvCell(song.artist),
    escapeCsvCell(song.genre),
    escapeCsvCell(song.language),
    escapeCsvCell(song.reason),
    escapeCsvCell(buildYouTubeSearchUrl(song.title, song.artist)),
    escapeCsvCell(buildSpotifySearchUrl(song.title, song.artist)),
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
