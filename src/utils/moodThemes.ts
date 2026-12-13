import type { MoodCategory } from '../types/mood';

export interface MoodTheme {
  label: string;
  lightGradient: string;
  darkGradient: string;
  accentBg: string;
  accentText: string;
  barColor: string;
  chartDot: string;
}

export const MOOD_CATEGORIES: MoodCategory[] = [
  'Happy',
  'Sad',
  'Calm',
  'Energetic',
  'Romantic',
  'Angry',
  'Focused',
  'Nostalgic',
];

export const DEFAULT_MOOD_THEME: MoodTheme = {
  label: 'Neutral',
  lightGradient: 'from-slate-50 via-stone-50 to-sky-50/70',
  darkGradient: 'dark:from-slate-950 dark:via-slate-950 dark:to-slate-900',
  accentBg: 'bg-slate-900 dark:bg-slate-100',
  accentText: 'text-slate-900 dark:text-slate-100',
  barColor: 'bg-slate-700 dark:bg-slate-300',
  chartDot: '#475569',
};

export const MOOD_THEMES: Record<MoodCategory, MoodTheme> = {
  Happy: {
    label: 'Happy',
    lightGradient: 'from-amber-50/90 via-yellow-50/60 to-orange-50/70',
    darkGradient: 'dark:from-slate-950 dark:via-amber-950/30 dark:to-stone-950',
    accentBg: 'bg-amber-600 dark:bg-amber-500',
    accentText: 'text-amber-700 dark:text-amber-300',
    barColor: 'bg-amber-500',
    chartDot: '#d97706',
  },
  Sad: {
    label: 'Sad',
    lightGradient: 'from-slate-100 via-sky-50/70 to-indigo-50/60',
    darkGradient: 'dark:from-slate-950 dark:via-sky-950/35 dark:to-slate-900',
    accentBg: 'bg-sky-700 dark:bg-sky-500',
    accentText: 'text-sky-700 dark:text-sky-300',
    barColor: 'bg-sky-600 dark:bg-sky-400',
    chartDot: '#0284c7',
  },
  Calm: {
    label: 'Calm',
    lightGradient: 'from-emerald-50/75 via-teal-50/55 to-slate-50',
    darkGradient: 'dark:from-slate-950 dark:via-teal-950/30 dark:to-slate-900',
    accentBg: 'bg-teal-700 dark:bg-teal-500',
    accentText: 'text-teal-700 dark:text-teal-300',
    barColor: 'bg-teal-600 dark:bg-teal-400',
    chartDot: '#0d9488',
  },
  Energetic: {
    label: 'Energetic',
    lightGradient: 'from-orange-50/85 via-rose-50/60 to-amber-50/70',
    darkGradient: 'dark:from-slate-950 dark:via-orange-950/30 dark:to-stone-950',
    accentBg: 'bg-orange-600 dark:bg-orange-500',
    accentText: 'text-orange-700 dark:text-orange-300',
    barColor: 'bg-orange-500',
    chartDot: '#ea580c',
  },
  Romantic: {
    label: 'Romantic',
    lightGradient: 'from-rose-50/85 via-pink-50/60 to-stone-50',
    darkGradient: 'dark:from-slate-950 dark:via-rose-950/30 dark:to-stone-950',
    accentBg: 'bg-rose-700 dark:bg-rose-500',
    accentText: 'text-rose-700 dark:text-rose-300',
    barColor: 'bg-rose-500',
    chartDot: '#e11d48',
  },
  Angry: {
    label: 'Angry',
    lightGradient: 'from-red-50/75 via-stone-100 to-zinc-100',
    darkGradient: 'dark:from-zinc-950 dark:via-red-950/30 dark:to-slate-950',
    accentBg: 'bg-red-700 dark:bg-red-500',
    accentText: 'text-red-700 dark:text-red-300',
    barColor: 'bg-red-600 dark:bg-red-500',
    chartDot: '#dc2626',
  },
  Focused: {
    label: 'Focused',
    lightGradient: 'from-indigo-50/75 via-slate-50 to-cyan-50/60',
    darkGradient: 'dark:from-slate-950 dark:via-indigo-950/30 dark:to-slate-900',
    accentBg: 'bg-indigo-700 dark:bg-indigo-500',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    barColor: 'bg-indigo-600 dark:bg-indigo-400',
    chartDot: '#4f46e5',
  },
  Nostalgic: {
    label: 'Nostalgic',
    lightGradient: 'from-stone-100 via-amber-50/60 to-orange-50/50',
    darkGradient: 'dark:from-stone-950 dark:via-amber-950/25 dark:to-slate-950',
    accentBg: 'bg-stone-800 dark:bg-amber-600',
    accentText: 'text-stone-700 dark:text-amber-300',
    barColor: 'bg-amber-700 dark:bg-amber-500',
    chartDot: '#b45309',
  },
};

export function getMoodTheme(category: MoodCategory | null | undefined): MoodTheme {
  if (!category) return DEFAULT_MOOD_THEME;
  return MOOD_THEMES[category] ?? DEFAULT_MOOD_THEME;
}

export const LANGUAGE_OPTIONS = [
  'All Languages',
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Spanish',
  'Korean',
  'Instrumental',
] as const;

export const GENRE_OPTIONS = [
  'Any Genre',
  'Pop',
  'Indie',
  'Lo-Fi',
  'Classical',
  'Rock',
  'R&B',
  'Electronic',
  'Acoustic',
  'Hip-Hop',
] as const;
