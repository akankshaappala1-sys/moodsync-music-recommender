import { motion } from 'motion/react';
import type { MoodAnalysisResult, RecommendationGoal } from '../types/mood';
import { getMoodTheme } from '../utils/moodThemes';

interface MoodInsightBannerProps {
  result: MoodAnalysisResult;
  goal: RecommendationGoal;
}

export function MoodInsightBanner({ result, goal }: MoodInsightBannerProps) {
  const theme = getMoodTheme(result.moodCategory);
  const intensityPct = Math.min(100, Math.max(10, result.intensity * 10));

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Emotion analysis"
      className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-5 sm:p-7 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className={theme.accentText}>{result.moodCategory}</span>
            <span aria-hidden="true">·</span>
            <span>{goal === 'lift' ? 'Lifting your mood' : 'Matching your mood'}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            {result.detectedEmotion}
          </h2>
          <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            {result.empatheticMessage}
          </p>
        </div>

        <div className="md:w-56 shrink-0 pt-1">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Emotional Intensity
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {result.intensity}/10
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={result.intensity}
            aria-valuemin={1}
            aria-valuemax={10}
            aria-label={`Emotional intensity ${result.intensity} out of 10`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${theme.barColor}`}
              style={{ width: `${intensityPct}%` }}
            />
          </div>
        </div>
      </div>
    </motion.section>
  );
}
