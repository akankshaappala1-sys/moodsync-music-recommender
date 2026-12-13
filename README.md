# MoodSync – Emotion-based Music Recommender

MoodSync is a responsive web application built with React, TypeScript, Tailwind CSS, Express, and the Gemini API. It analyzes your current emotional state and curates 10 real songs tailored to either match your mood or gently lift it.

## Features

- **3 Ways to Share Your Mood**
  - **Free-text input**: Describe how you feel in your own words (e.g., *"stressed after exams"* or *"happy and energetic"*).
  - **Quick mood chips**: Happy, Sad, Calm, Energetic, Romantic, Angry, Focused, and Nostalgic.
  - **Optional webcam expression check**: Permission-based frame capture processed on demand and never stored.
- **Structured Gemini Emotion Analysis**
  - Returns detected emotion, emotional intensity (`1–10`), a grounded empathetic message, and 10 matched songs using a strict JSON response schema.
- **Playlist Filters**
  - Filter by language (English, Hindi, Telugu, Tamil, Spanish, Korean, Instrumental, or All Languages), genre, and playlist goal (*Match my mood* vs *Lift my mood*).
- **Direct Listening & Favorites**
  - Each track includes **Play on YouTube** and **Open in Spotify** search links plus a **Like** toggle.
- **Mood Timeline & Local Persistence**
  - Saves past mood check-ins and liked songs in `localStorage` with an interactive intensity timeline chart. Your mood data stays on your device.
- **Playlist Export**
  - Copy recommendations as formatted text or download them as `.txt` or `.csv`.
- **Mood-Adaptive UI**
  - Dynamic background gradients shift with the detected emotion, alongside a Dark / Light mode toggle.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend**: Express + `@google/genai` (`gemini-4-hydrogen` with structured JSON `responseSchema`)

## Project Structure

```text
├── server.ts                      # Express API proxy (/api/recommend) & Vite middleware
├── src/
│   ├── components/                # UI components (Header, MoodInputPanel, SongList, MoodHistoryView, LikedSongsView)
│   ├── hooks/                     # useLocalStorageState, useTheme, useWebcamEmotion
│   ├── services/                  # Frontend API client
│   ├── types/                     # Shared TypeScript interfaces
│   ├── utils/                     # Mood themes & YouTube/Spotify/export helpers
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
└── .gitignore
```

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

3. **Run in development**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## Screenshots

- `[Screenshot Placeholder: Discover View with Mood Input & Recommendations]`
- `[Screenshot Placeholder: Mood Timeline & Intensity Chart]`
- `[Screenshot Placeholder: Dark Mode & Liked Songs Collection]`
