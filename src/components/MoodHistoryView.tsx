import { useMemo, useState } from 'react';
import { ArrowUpRight, Clock, Trash2 } from 'lucide-react';
import type { MoodHistoryEntry } from '../types/mood';
import { getMoodTheme } from '../utils/moodThemes';

interface MoodHistoryViewProps {
  history: MoodHistoryEntry[];
  onLoadEntry: (entry: MoodHistoryEntry) => void;
  onClearHistory: () => void;
  onGoDiscover: () => void;
}

export function MoodHistoryView({
  history,
  onLoadEntry,
  onClearHistory,
  onGoDiscover,
}: MoodHistoryViewProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return { avgIntensity: '0.0', topMood: '—' };
    }
    const total = history.reduce((sum, item) => sum + item.intensity, 0);
    const counts = new Map<string, number>();
    history.forEach((item) => {
      counts.set(item.moodCategory, (counts.get(item.moodCategory) ?? 0) + 1);
    });
    let topMood = history[0].moodCategory;
    let bestCount = 0;
    counts.forEach((count, mood) => {
      if (count > bestCount) {
        bestCount = count;
        topMood = mood as typeof topMood;
      }
    });
    return {
      avgIntensity: (total / history.length).toFixed(1),
      topMood,
    };
  }, [history]);

  // Chronological slice for chart (oldest -> newest, up to 14 entries)
  const chartEntries = useMemo(() => {
    return [...history].slice(0, 14).reverse();
  }, [history]);

  const activeEntry = useMemo(() => {
    if (hoveredId) {
      return chartEntries.find((e) => e.id === hoveredId) ?? chartEntries[chartEntries.length - 1];
    }
    return chartEntries[chartEntries.length - 1];
  }, [chartEntries, hoveredId]);

  if (history.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/60 p-8 sm:p-12 text-center space-y-4">
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <Clock className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            No mood timeline yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Your past mood check-ins and playlists will appear here automatically on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoDiscover}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150"
        >
          Analyze Your First Mood
        </button>
      </section>
    );
  }

  // SVG chart coordinate math
  const svgWidth = 720;
  const svgHeight = 200;
  const padX = 28;
  const padY = 24;
  const plotW = svgWidth - padX * 2;
  const plotH = svgHeight - padY * 2;

  const points = chartEntries.map((entry, index) => {
    const x =
      chartEntries.length === 1
        ? padX + plotW / 2
        : padX + (index / (chartEntries.length - 1)) * plotW;
    const y = padY + ((10 - entry.intensity) / 9) * plotH;
    return { x, y, entry };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-6">
      {/* Top summary row */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Mood Timeline
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Stored locally in your browser. Click any check-in to revisit its playlist.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:hover:border-red-900 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-4 border-y border-slate-200/80 dark:border-slate-800 py-4">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Check-ins</span>
            <span className="font-display text-xl sm:text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {history.length}
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Avg Intensity</span>
            <span className="font-display text-xl sm:text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {stats.avgIntensity}/10
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Top Mood</span>
            <span className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white truncate block">
              {stats.topMood}
            </span>
          </div>
        </div>

        {/* Intensity Timeline Chart */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Intensity over recent sessions (1–10)</span>
            {activeEntry && (
              <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                {activeEntry.detectedEmotion} ({activeEntry.intensity}/10) ·{' '}
                {new Date(activeEntry.timestamp).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[460px] h-48"
              role="img"
              aria-label="Mood intensity timeline chart"
            >
              {[2, 5, 8, 10].map((level) => {
                const y = padY + ((10 - level) / 9) * plotH;
                return (
                  <g key={level}>
                    <line
                      x1={padX}
                      x2={svgWidth - padX}
                      y1={y}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
                    >
                      {level}
                    </text>
                  </g>
                );
              })}

              {points.length > 1 && (
                <polyline
                  fill="none"
                  className="stroke-slate-400 dark:stroke-slate-600"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {points.map(({ x, y, entry }) => {
                const theme = getMoodTheme(entry.moodCategory);
                const isSelected = activeEntry?.id === entry.id;
                return (
                  <g
                    key={entry.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredId(entry.id)}
                    onClick={() => onLoadEntry(entry)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 7 : 5}
                      fill={theme.chartDot}
                      className="stroke-white dark:stroke-slate-900 transition-all duration-150"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Chronological list */}
      <section aria-label="Past mood entries" className="space-y-3">
        {history.map((entry) => {
          const theme = getMoodTheme(entry.moodCategory);
          const dateLabel = new Date(entry.timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });

          return (
            <article
              key={entry.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-5 shadow-sm"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className={`font-medium ${theme.accentText}`}>{entry.moodCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{entry.intensity}/10</span>
                  <span aria-hidden="true">·</span>
                  <span>{dateLabel}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  {entry.detectedEmotion}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                  {entry.empatheticMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onLoadEntry(entry)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Open {entry.songs.length} Songs</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
