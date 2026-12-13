import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_MOOD_CATEGORIES = new Set([
  'Happy',
  'Sad',
  'Calm',
  'Energetic',
  'Romantic',
  'Angry',
  'Focused',
  'Nostalgic',
]);

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (attempt < maxRetries && (status === 429 || status === 503)) {
        await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/recommend', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'The Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to generate recommendations.',
        });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const moodText = sanitizeText(body.moodText, 500);
      const quickMood = sanitizeText(body.quickMood, 40);
      const language = sanitizeText(body.language, 60) || 'All Languages';
      const genre = sanitizeText(body.genre, 60) || 'Any Genre';
      const goal = body.goal === 'lift' ? 'lift' : 'match';

      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : '';

      if (!moodText && !quickMood && !imageBase64) {
        res.status(400).json({
          error: 'Please share how you feel by typing a note, choosing a mood chip, or capturing a quick photo.',
        });
        return;
      }

      if (imageBase64) {
        if (!ALLOWED_MIME_TYPES.has(imageMimeType)) {
          res.status(400).json({ error: 'Unsupported image format. Please use JPEG, PNG, or WebP.' });
          return;
        }
        if (imageBase64.length > 5_500_000) {
          res.status(400).json({ error: 'Captured image is too large. Please try again.' });
          return;
        }
      }

      const goalInstruction =
        goal === 'lift'
          ? 'The user wants to LIFT their mood: acknowledge their current feeling, then gently guide the 10 songs toward uplifting, hopeful, energizing, or comforting tracks that shift them into a brighter state.'
          : 'The user wants to MATCH their mood: curate 10 songs that deeply resonate with and mirror their current emotional tone.';

      const languageConstraint =
        language !== 'All Languages'
          ? `All 10 recommended songs MUST primarily be in ${language}.`
          : 'Include a cohesive mix or the most fitting language(s) for the vibe (you may include English, Hindi, Telugu, Tamil, Korean, Spanish, or instrumental tracks where appropriate).';

      const genreConstraint =
        genre !== 'Any Genre'
          ? `Prioritize the "${genre}" genre (or closely adjacent sub-genres when needed for variety).`
          : 'Select genres that naturally fit the detected emotion.';

      const inputSummaryParts: string[] = [];
      if (quickMood) inputSummaryParts.push(`Selected mood chip: "${quickMood}"`);
      if (moodText) inputSummaryParts.push(`User description: "${moodText}"`);
      if (imageBase64) {
        inputSummaryParts.push(
          'A facial expression snapshot from the user webcam is attached. Infer their primary emotion gently from their expression and posture.'
        );
      }

      const prompt = [
        'Analyze the user emotional input and recommend exactly 10 real, well-known or acclaimed songs.',
        inputSummaryParts.join('\n'),
        goalInstruction,
        languageConstraint,
        genreConstraint,
        'Requirements:',
        '1. moodCategory MUST be exactly one of: Happy, Sad, Calm, Energetic, Romantic, Angry, Focused, Nostalgic.',
        '2. detectedEmotion should be a natural, human 1-3 word emotion description (e.g., "Quietly Overwhelmed", "Sunlit Joy", "Calm Focus").',
        '3. intensity must be an integer from 1 (very mild) to 10 (very intense).',
        '4. empatheticMessage should be a warm, grounded, 1-2 sentence supportive note without clichés or toxic positivity.',
        '5. songs must contain exactly 10 real songs with accurate title, artist, genre, language, and a concise 1-line reason why each track fits.',
      ].join('\n\n');

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({ text: prompt });

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction:
              'You are MoodSync, a thoughtful music curator and empathetic listener. Always recommend real, verifiable songs by real artists and strictly follow the JSON schema.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                moodCategory: {
                  type: Type.STRING,
                  description:
                    'One of: Happy, Sad, Calm, Energetic, Romantic, Angry, Focused, Nostalgic',
                },
                detectedEmotion: {
                  type: Type.STRING,
                  description: 'A natural 1 to 3 word description of the detected emotion.',
                },
                intensity: {
                  type: Type.INTEGER,
                  description: 'Emotional intensity from 1 to 10.',
                },
                empatheticMessage: {
                  type: Type.STRING,
                  description: 'A warm, concise 1-2 sentence empathetic message.',
                },
                songs: {
                  type: Type.ARRAY,
                  description: 'Exactly 10 matched song recommendations.',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: 'Song title.' },
                      artist: { type: Type.STRING, description: 'Performing artist or band.' },
                      genre: { type: Type.STRING, description: 'Primary music genre.' },
                      language: { type: Type.STRING, description: 'Primary vocal language or Instrumental.' },
                      reason: { type: Type.STRING, description: 'One-line reason this song fits.' },
                    },
                    required: ['title', 'artist', 'genre', 'language', 'reason'],
                  },
                },
              },
              required: ['moodCategory', 'detectedEmotion', 'intensity', 'empatheticMessage', 'songs'],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Received an empty response from Gemini. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        moodCategory?: string;
        detectedEmotion?: string;
        intensity?: number;
        empatheticMessage?: string;
        songs?: Array<{
          title?: string;
          artist?: string;
          genre?: string;
          language?: string;
          reason?: string;
        }>;
      };

      const normalizedCategory = VALID_MOOD_CATEGORIES.has(parsed.moodCategory ?? '')
        ? (parsed.moodCategory as string)
        : VALID_MOOD_CATEGORIES.has(quickMood)
          ? quickMood
          : 'Calm';

      const clampedIntensity = Math.min(10, Math.max(1, Math.round(Number(parsed.intensity) || 5)));

      const sanitizedSongs = Array.isArray(parsed.songs)
        ? parsed.songs
            .slice(0, 10)
            .map((s) => ({
              title: sanitizeText(s.title, 120) || 'Untitled Track',
              artist: sanitizeText(s.artist, 120) || 'Unknown Artist',
              genre: sanitizeText(s.genre, 60) || genre,
              language: sanitizeText(s.language, 40) || language,
              reason: sanitizeText(s.reason, 220) || 'Curated to complement your current emotional state.',
            }))
        : [];

      if (sanitizedSongs.length === 0) {
        res.status(502).json({ error: 'Could not build a playlist from the response. Please try again.' });
        return;
      }

      res.json({
        moodCategory: normalizedCategory,
        detectedEmotion: sanitizeText(parsed.detectedEmotion, 60) || normalizedCategory,
        intensity: clampedIntensity,
        empatheticMessage:
          sanitizeText(parsed.empatheticMessage, 320) ||
          'Take a breath and let these tracks meet you right where you are.',
        songs: sanitizedSongs,
      });
    } catch (err: unknown) {
      console.error('Gemini recommendation error:', err);
      const status = (err as { status?: number })?.status;
      const msg = (err as { message?: string })?.message || '';

      if (status === 403 || status === 400 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
        res.status(502).json({
          error:
            'The configured Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Rate limit reached on the Gemini API. Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        error: 'Something went wrong while analyzing your mood. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MoodSync server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
