export type MoodCategory =
  | 'Happy'
  | 'Sad'
  | 'Calm'
  | 'Energetic'
  | 'Romantic'
  | 'Angry'
  | 'Focused'
  | 'Nostalgic';

export type RecommendationGoal = 'match' | 'lift';

export interface FilterOptions {
  language: string;
  genre: string;
  goal: RecommendationGoal;
}

export interface SongRecommendation {
  title: string;
  artist: string;
  genre: string;
  language: string;
  reason: string;
}

export interface MoodAnalysisResult {
  moodCategory: MoodCategory;
  detectedEmotion: string;
  intensity: number;
  empatheticMessage: string;
  songs: SongRecommendation[];
}

export interface MoodHistoryEntry {
  id: string;
  timestamp: string;
  inputSummary: string;
  inputSource: 'text' | 'chip' | 'camera';
  moodCategory: MoodCategory;
  detectedEmotion: string;
  intensity: number;
  empatheticMessage: string;
  goal: RecommendationGoal;
  songs: SongRecommendation[];
}

export interface LikedSong extends SongRecommendation {
  id: string;
  likedAt: string;
  moodCategory: MoodCategory;
}

export interface RecommendRequestPayload {
  moodText?: string;
  quickMood?: MoodCategory;
  imageBase64?: string;
  imageMimeType?: string;
  language: string;
  genre: string;
  goal: RecommendationGoal;
}
