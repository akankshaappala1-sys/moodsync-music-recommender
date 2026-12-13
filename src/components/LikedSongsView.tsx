import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Heart, Play, Search } from 'lucide-react';
import type { LikedSong } from '../types/mood';
import {
  buildSpotifySearchUrl,
  buildYouTubeSearchUrl,
  formatPlaylistAsCsv,
  formatPlaylistAsText,
  triggerFileDownload,
} from '../utils/musicLinks';

interface LikedSongsViewProps {
  likedSongs: LikedSong[];
  onRemoveLiked: (id: string) => void;
  onGoDiscover: () => void;
}

export function LikedSongsView({
  likedSongs,
  onRemoveLiked,
  onGoDiscover,
}: LikedSongsViewProps) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return likedSongs;
    return likedSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.genre.toLowerCase().includes(q) ||
        song.language.toLowerCase().includes(q) ||
        song.moodCategory.toLowerCase().includes(q)
    );
  }, [likedSongs, query]);

  const handleCopy = async () => {
    const text = formatPlaylistAsText(filteredSongs, 'MoodSync Liked Songs');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      triggerFileDownload(text, 'moodsync-liked-songs.txt', 'text/plain;charset=utf-8');
    }
  };

  const handleDownloadTxt = () => {
    const text = formatPlaylistAsText(filteredSongs, 'MoodSync Liked Songs');
    triggerFileDownload(text, 'moodsync-liked-songs.txt', 'text/plain;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    const csv = formatPlaylistAsCsv(filteredSongs);
    triggerFileDownload(csv, 'moodsync-liked-songs.csv', 'text/csv;charset=utf-8');
  };

  if (likedSongs.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/60 p-8 sm:p-12 text-center space-y-4">
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <Heart className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            No liked songs yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Tap the heart icon on any recommended track to save it to your personal collection on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoDiscover}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150"
        >
          Discover Tracks
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Liked Songs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {likedSongs.length} saved {likedSongs.length === 1 ? 'track' : 'tracks'} on this device
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .txt</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .csv</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter liked songs by title, artist, genre, language, or mood..."
            aria-label="Filter liked songs"
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/60 pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-slate-300 focus:outline-none"
          />
        </div>
      </section>

      {filteredSongs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
          No liked tracks match "{query}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSongs.map((song) => (
            <article
              key={song.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white truncate">
                      {song.title}
                    </h3>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                      {song.artist}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveLiked(song.id)}
                    aria-label={`Remove ${song.title} from liked songs`}
                    className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 inline-flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors duration-150 shrink-0"
                  >
                    <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{song.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{song.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>{song.moodCategory}</span>
                </div>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{song.reason}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={buildYouTubeSearchUrl(song.title, song.artist)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play on YouTube</span>
                </a>
                <a
                  href={buildSpotifySearchUrl(song.title, song.artist)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open in Spotify</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
