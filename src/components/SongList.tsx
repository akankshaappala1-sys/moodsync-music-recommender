import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Music,
  Play,
  RefreshCw,
} from 'lucide-react';
import type { MoodCategory, SongRecommendation } from '../types/mood';
import {
  buildSongId,
  buildSpotifySearchUrl,
  buildYouTubeSearchUrl,
  formatPlaylistAsCsv,
  formatPlaylistAsText,
  triggerFileDownload,
} from '../utils/musicLinks';

interface SongListProps {
  songs: SongRecommendation[];
  moodCategory: MoodCategory | null;
  detectedEmotion?: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  likedSongIds: Set<string>;
  onToggleLike: (song: SongRecommendation) => void;
}

export function SongList({
  songs,
  moodCategory,
  detectedEmotion,
  isLoading,
  error,
  onRetry,
  likedSongIds,
  onToggleLike,
}: SongListProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyText = async () => {
    const heading = detectedEmotion
      ? `MoodSync Playlist — ${detectedEmotion}`
      : 'MoodSync Playlist';
    const text = formatPlaylistAsText(songs, heading);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for clipboard restrictions
      triggerFileDownload(text, 'moodsync-playlist.txt', 'text/plain;charset=utf-8');
    }
  };

  const handleDownloadTxt = () => {
    const heading = detectedEmotion
      ? `MoodSync Playlist — ${detectedEmotion}`
      : 'MoodSync Playlist';
    const text = formatPlaylistAsText(songs, heading);
    const slug = (moodCategory || 'playlist').toLowerCase();
    triggerFileDownload(text, `moodsync-${slug}.txt`, 'text/plain;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    const csv = formatPlaylistAsCsv(songs);
    const slug = (moodCategory || 'playlist').toLowerCase();
    triggerFileDownload(csv, `moodsync-${slug}.csv`, 'text/csv;charset=utf-8');
  };

  if (isLoading) {
    return (
      <section aria-label="Loading recommendations" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 rounded-md bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
          <div className="h-9 w-56 rounded-lg bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  <div className="h-4 w-1/2 rounded bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
                </div>
                <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="h-3.5 w-1/3 rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
              <div className="h-4 w-full rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
              <div className="flex gap-2 pt-1">
                <div className="h-10 w-36 rounded-lg bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                <div className="h-10 w-36 rounded-lg bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 text-center space-y-4"
      >
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Could not load recommendations
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </section>
    );
  }

  if (songs.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-8 sm:p-12 text-center">
        <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          <Music className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Ready when you are
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Share a few words about your day, tap a mood chip, or scan your expression to get 10 matched songs.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Recommended songs" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Recommended Tracks
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {songs.length} songs curated for this moment
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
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
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .txt</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .csv</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {songs.map((song, idx) => {
          const id = buildSongId(song);
          const isLiked = likedSongIds.has(id);
          const ytUrl = buildYouTubeSearchUrl(song.title, song.artist);
          const spotifyUrl = buildSpotifySearchUrl(song.title, song.artist);

          return (
            <motion.article
              key={`${id}-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.2,
                delay: Math.min(idx * 0.03, 0.24),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-sm p-5 shadow-sm transition-colors duration-150 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-display text-base font-semibold text-slate-950 dark:text-white truncate">
                        {song.title}
                      </h4>
                    </div>
                    <p className="mt-0.5 pl-6 text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                      {song.artist}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleLike(song)}
                    aria-pressed={isLiked}
                    aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
                    className={`min-h-[44px] min-w-[44px] -mt-1 -mr-1 inline-flex items-center justify-center rounded-xl transition-colors duration-150 shrink-0 ${
                      isLiked
                        ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40'
                        : 'text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Unboxed metadata with typographic separator */}
                <div className="mt-2.5 pl-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{song.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{song.language}</span>
                </div>

                <p className="mt-2.5 pl-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {song.reason}
                </p>
              </div>

              <div className="mt-4 pl-6 flex flex-wrap items-center gap-2">
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play on YouTube</span>
                </a>
                <a
                  href={spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open in Spotify</span>
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
