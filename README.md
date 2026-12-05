# CodeNexa

An AI-powered, gamified Python learning platform that helps beginners master Python through a structured 45-day course, interactive coding challenges, quizzes, and personalized AI tutoring.

---

## NexaBot — Drop-in Python Tutor Feature for CodeNexa

A self-contained **React / Next.js** AI Python tutor widget (`src/features/nexabot/`) powered by the **Gemini API**, built for **CodeNexa** (45-day game-based Python learning).

### What's Inside `src/features/nexabot/`

- `CodeNexaChatbot.tsx` & `CodeNexaChatbot.css` — Floating chat widget (`'use client'` ready, `dark` / `light` themes, `bottom-right` / `bottom-left` placement, `sessionStorage` persistence across lesson pages, and optional controlled `isOpen` / `hideLauncher` props).
- `RunnableCodeBlock.tsx` & `pythonRunner.ts` — In-browser Python execution via Pyodide with **Edit**, **Copy**, **Run ▶**, and **"Ask NexaBot to explain this error"** buttons.
- `curriculum.mjs` — 45-Day Python Quest context map (`CURRICULUM_DAYS`, `getDayInfo`).
- `chatService.mjs` — Gemini API integration (`askCodeNexaBot`, `buildSystemPrompt`) + Demo Mode fallback when `GEMINI_API_KEY` is not set yet.
- `index.ts` — Clean barrel export (`CodeNexaChatbot`, types, and curriculum helpers).

---

### Add NexaBot as a Feature to Your Existing CodeNexa Project

#### 1. Copy the feature folder

Copy the single folder `src/features/nexabot/` into your CodeNexa project at `src/features/nexabot/` (or `features/nexabot/` if you don't use `src/`).

#### 2. Add the backend endpoint (keeps your Gemini key secret)

- **Next.js App Router:** Copy `api-templates/nextjs-app-router/route.ts` to `app/api/codenexa-chat/route.ts` (or `src/app/api/codenexa-chat/route.ts`).
- **Next.js Pages Router:** Copy `api-templates/nextjs-pages-router/codenexa-chat.ts` to `pages/api/codenexa-chat.ts` (or `src/pages/api/codenexa-chat.ts`) and adjust its import path to `features/nexabot/chatService.mjs`.
- **Vite / React + Node backend:** Mount `askCodeNexaBot` from `src/features/nexabot/chatService.mjs` on `POST /api/codenexa-chat` (see `server/index.js` for a ready example).

#### 3. Set your Gemini API key

Add `GEMINI_API_KEY` (free from [Google AI Studio](https://aistudio.google.com/apikey)) to your existing CodeNexa `.env.local` (Next.js) or `.env` (Node server):

```env
GEMINI_API_KEY=your_actual_key_here
```

#### 4. Render `<CodeNexaChatbot />` in CodeNexa

```tsx
import { CodeNexaChatbot } from '@/features/nexabot';

export default function LessonPage({ dayNumber, topicTitle }: { dayNumber: number; topicTitle: string }) {
  return (
    <>
      {/* Your existing CodeNexa game UI */}
      <CodeNexaChatbot
        currentDay={dayNumber}
        currentTopic={topicTitle}
        theme="dark"
        position="bottom-right"
        apiEndpoint="/api/codenexa-chat"
      />
    </>
  );
}
```

---

### Preview Locally in This Workspace

```bash
npm install
npm run dev:all
```

Run tests & build:

```bash
npm test
npm run build
```
