import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Camera, Loader2, Lock, Send, X } from 'lucide-react';
import type { FilterOptions, MoodCategory } from '../types/mood';
import { GENRE_OPTIONS, LANGUAGE_OPTIONS, MOOD_CATEGORIES } from '../utils/moodThemes';
import { useWebcamEmotion } from '../hooks/useWebcamEmotion';

interface MoodInputPanelProps {
  moodText: string;
  onMoodTextChange: (value: string) => void;
  selectedChip: MoodCategory | null;
  onSelectChip: (chip: MoodCategory | null) => void;
  filters: FilterOptions;
  onFiltersChange: (next: FilterOptions) => void;
  isLoading: boolean;
  onSubmitTextOrChip: () => void;
  onSubmitCameraFrame: (base64: string, mimeType: string) => void;
}

export function MoodInputPanel({
  moodText,
  onMoodTextChange,
  selectedChip,
  onSelectChip,
  filters,
  onFiltersChange,
  isLoading,
  onSubmitTextOrChip,
  onSubmitCameraFrame,
}: MoodInputPanelProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const { videoRef, status, errorMessage, startCamera, stopCamera, captureFrame } =
    useWebcamEmotion();

  const handleOpenCamera = async () => {
    setValidationError(null);
    setCameraOpen(true);
    await startCamera();
  };

  const handleCloseCamera = () => {
    stopCamera();
    setCameraOpen(false);
  };

  const handleCaptureAndAnalyze = () => {
    const frame = captureFrame();
    if (!frame) {
      setValidationError('Camera feed is still warming up. Please wait a moment and try again.');
      return;
    }
    stopCamera();
    setCameraOpen(false);
    onSubmitCameraFrame(frame.base64, frame.mimeType);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!moodText.trim() && !selectedChip) {
      setValidationError('Describe how you feel or select one of the mood options below.');
      return;
    }
    setValidationError(null);
    onSubmitTextOrChip();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!moodText.trim() && !selectedChip) {
        setValidationError('Describe how you feel or select one of the mood options below.');
        return;
      }
      setValidationError(null);
      onSubmitTextOrChip();
    }
  };

  return (
    <section
      aria-label="Mood input and filters"
      className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-5 sm:p-7 shadow-sm"
    >
      <form onSubmit={handleFormSubmit} className="space-y-6">
        {/* Way 1: Natural Language Input */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <label
              htmlFor="mood-description"
              className="text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Describe how you feel
            </label>
            <button
              type="button"
              onClick={cameraOpen ? handleCloseCamera : handleOpenCamera}
              disabled={isLoading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cameraOpen ? 'Close Camera' : 'Detect via Camera'}</span>
            </button>
          </div>

          <textarea
            id="mood-description"
            rows={2}
            value={moodText}
            onChange={(e) => {
              onMoodTextChange(e.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g., stressed after exams and need quiet acoustic warmth, or happy and energetic for a morning walk..."
            className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-3 text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-900 dark:focus:border-slate-300 focus:outline-none transition-colors duration-150"
          />
        </div>

        {/* Way 3: Optional Webcam Face-Emotion Drawer */}
        {cameraOpen && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Optional Expression Check
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Frames are captured only when you click analyze and are never saved.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseCamera}
                aria-label="Close camera preview"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {status === 'error' && errorMessage ? (
              <div
                role="alert"
                className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200"
              >
                {errorMessage}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-full sm:w-64 aspect-[4/3] overflow-hidden rounded-lg bg-slate-900">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover -scale-x-100"
                  />
                  {status === 'requesting' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 text-xs text-slate-200">
                      Requesting camera access...
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleCaptureAndAnalyze}
                    disabled={status !== 'active' || isLoading}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Capture & Analyze</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseCamera}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Way 2: Quick Mood Chips */}
        <div>
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
            Or pick a mood directly
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick mood selection">
            {MOOD_CATEGORIES.map((chip) => {
              const active = selectedChip === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onSelectChip(active ? null : chip);
                    if (validationError) setValidationError(null);
                  }}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-sm'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters & Goal Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          <div>
            <label
              htmlFor="filter-language"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Language
            </label>
            <select
              id="filter-language"
              value={filters.language}
              onChange={(e) => onFiltersChange({ ...filters, language: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-slate-900 dark:focus:border-slate-300 focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-genre"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Genre
            </label>
            <select
              id="filter-genre"
              value={filters.genre}
              onChange={(e) => onFiltersChange({ ...filters, genre: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-slate-900 dark:focus:border-slate-300 focus:outline-none"
            >
              {GENRE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Playlist Goal
            </span>
            <div
              className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-950 p-1 min-h-[44px]"
              role="group"
              aria-label="Playlist goal"
            >
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, goal: 'match' })}
                className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  filters.goal === 'match'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Match my mood
              </button>
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, goal: 'lift' })}
                className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  filters.goal === 'lift'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Lift my mood
              </button>
            </div>
          </div>

          <div className="flex items-end sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-white transition-colors duration-150 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Find Music</span>
                </>
              )}
            </button>
          </div>
        </div>

        {validationError && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300 font-medium">
            {validationError}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Your mood data stays on your device.</span>
        </div>
      </form>
    </section>
  );
}
