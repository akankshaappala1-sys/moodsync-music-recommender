import { useCallback, useMemo, useState } from 'react';
import { Header, type AppView } from './components/Header';
import { LikedSongsView } from './components/LikedSongsView';
import { MoodHistoryView } from './components/MoodHistoryView';
import { MoodInputPanel } from './components/MoodInputPanel';
import { MoodInsightBanner } from './components/MoodInsightBanner';
import { SongList } from './components/SongList';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { useTheme } from './hooks/useTheme';
import { fetchMoodRecommendations } from './services/recommendationApi';
import type {
  FilterOptions,
  LikedSong,
  MoodAnalysisResult,
  MoodCategory,
  MoodHistoryEntry,
  RecommendRequestPayload,
  SongRecommendation,
} from './types/mood';
import { getMoodTheme } from './utils/moodThemes';
import { buildSongId } from './utils/musicLinks';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState<AppView>('discover');

  const [moodText, setMoodText] = useState('');
  const [selectedChip, setSelectedChip] = useState<MoodCategory | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    language: 'All Languages',
    genre: 'Any Genre',
    goal: 'match',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<MoodAnalysisResult | null>(null);
  const [activeGoal, setActiveGoal] = useState<'match' | 'lift'>('match');
  const [lastPayload, setLastPayload] = useState<RecommendRequestPayload | null>(null);

  const [history, setHistory, clearHistory] = useLocalStorageState<MoodHistoryEntry[]>(
    'moodsync_history',
    []
  );
  const [likedSongs, setLikedSongs] = useLocalStorageState<LikedSong[]>(
    'moodsync_liked',
    []
  );

  const likedSongIds = useMemo(
    () => new Set(likedSongs.map((s) => s.id)),
    [likedSongs]
  );

  const activeMoodCategory = activeResult?.moodCategory ?? selectedChip;
  const moodTheme = getMoodTheme(activeMoodCategory);

  const runAnalysis = useCallback(
    async (
      payload: RecommendRequestPayload,
      inputSource: 'text' | 'chip' | 'camera',
      inputSummary: string
    ) => {
      setIsLoading(true);
      setError(null);
      setLastPayload(payload);

      try {
        const result = await fetchMoodRecommendations(payload);
        setActiveResult(result);
        setActiveGoal(payload.goal);

        const entry: MoodHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          timestamp: new Date().toISOString(),
          inputSummary,
          inputSource,
          moodCategory: result.moodCategory,
          detectedEmotion: result.detectedEmotion,
          intensity: result.intensity,
          empatheticMessage: result.empatheticMessage,
          goal: payload.goal,
          songs: result.songs,
        };

        setHistory((prev) => [entry, ...prev].slice(0, 50));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to analyze your mood right now. Please try again.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [setHistory]
  );

  const handleSubmitTextOrChip = () => {
    const trimmed = moodText.trim();
    const payload: RecommendRequestPayload = {
      moodText: trimmed || undefined,
      quickMood: selectedChip ?? undefined,
      language: filters.language,
      genre: filters.genre,
      goal: filters.goal,
    };

    const source = trimmed ? 'text' : 'chip';
    const summary = trimmed || selectedChip || 'Mood check-in';
    runAnalysis(payload, source, summary);
  };

  const handleSubmitCameraFrame = (base64: string, mimeType: string) => {
    const trimmed = moodText.trim();
    const payload: RecommendRequestPayload = {
      moodText: trimmed || undefined,
      quickMood: selectedChip ?? undefined,
      imageBase64: base64,
      imageMimeType: mimeType,
      language: filters.language,
      genre: filters.genre,
      goal: filters.goal,
    };

    runAnalysis(payload, 'camera', 'Camera expression check');
  };

  const handleRetry = () => {
    if (!lastPayload) return;
    const source = lastPayload.imageBase64
      ? 'camera'
      : lastPayload.moodText
        ? 'text'
        : 'chip';
    const summary =
      lastPayload.moodText || lastPayload.quickMood || 'Camera expression check';
    runAnalysis(lastPayload, source, summary);
  };

  const handleToggleLike = (song: SongRecommendation) => {
    const id = buildSongId(song);
    setLikedSongs((prev) => {
      const exists = prev.some((item) => item.id === id);
      if (exists) {
        return prev.filter((item) => item.id !== id);
      }
      const nextItem: LikedSong = {
        ...song,
        id,
        likedAt: new Date().toISOString(),
        moodCategory: activeResult?.moodCategory ?? selectedChip ?? 'Calm',
      };
      return [nextItem, ...prev];
    });
  };

  const handleRemoveLiked = (id: string) => {
    setLikedSongs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadHistoryEntry = (entry: MoodHistoryEntry) => {
    setActiveResult({
      moodCategory: entry.moodCategory,
      detectedEmotion: entry.detectedEmotion,
      intensity: entry.intensity,
      empatheticMessage: entry.empatheticMessage,
      songs: entry.songs,
    });
    setActiveGoal(entry.goal);
    setError(null);
    setActiveView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-gradient-to-br transition-colors duration-700 ${moodTheme.lightGradient} ${moodTheme.darkGradient} text-slate-900 dark:text-slate-100`}
    >
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
        historyCount={history.length}
        likedCount={likedSongs.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {activeView === 'discover' && (
          <>
            <div className="max-w-2xl space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Music tuned to how you actually feel
              </h1>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Write a quick note, choose a mood chip, or scan your expression to receive 10 curated tracks matched or lifted to your moment.
              </p>
            </div>

            <MoodInputPanel
              moodText={moodText}
              onMoodTextChange={setMoodText}
              selectedChip={selectedChip}
              onSelectChip={setSelectedChip}
              filters={filters}
              onFiltersChange={setFilters}
              isLoading={isLoading}
              onSubmitTextOrChip={handleSubmitTextOrChip}
              onSubmitCameraFrame={handleSubmitCameraFrame}
            />

            {activeResult && !isLoading && !error && (
              <MoodInsightBanner result={activeResult} goal={activeGoal} />
            )}

            <SongList
              songs={activeResult?.songs ?? []}
              moodCategory={activeResult?.moodCategory ?? null}
              detectedEmotion={activeResult?.detectedEmotion}
              isLoading={isLoading}
              error={error}
              onRetry={handleRetry}
              likedSongIds={likedSongIds}
              onToggleLike={handleToggleLike}
            />
          </>
        )}

        {activeView === 'history' && (
          <MoodHistoryView
            history={history}
            onLoadEntry={handleLoadHistoryEntry}
            onClearHistory={clearHistory}
            onGoDiscover={() => setActiveView('discover')}
          />
        )}

        {activeView === 'liked' && (
          <LikedSongsView
            likedSongs={likedSongs}
            onRemoveLiked={handleRemoveLiked}
            onGoDiscover={() => setActiveView('discover')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/70 dark:border-slate-800/70 py-5 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>MoodSync</span>
          <span>Your mood data stays on your device.</span>
        </div>
      </footer>
    </div>
  );
}
