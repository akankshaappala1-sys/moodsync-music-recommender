import type { MoodAnalysisResult, RecommendRequestPayload } from '../types/mood';

export async function fetchMoodRecommendations(
  payload: RecommendRequestPayload
): Promise<MoodAnalysisResult> {
  const response = await fetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => null)) as
    | (MoodAnalysisResult & { error?: string })
    | null;

  if (!response.ok) {
    throw new Error(
      data?.error || 'Unable to generate recommendations right now. Please try again.'
    );
  }

  if (!data || !Array.isArray(data.songs)) {
    throw new Error('Received an unexpected response format. Please try again.');
  }

  return data;
}
