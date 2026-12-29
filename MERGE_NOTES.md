# Track2Hire Frontend — Merge Notes (`merge/stage-1`)

Continued from `Code_D-F` (Next.js 14.2 App Router, TypeScript, Tailwind, shadcn/ui).
`ai-interview-prep` was used strictly as a read-only reference; no Clerk or P2 CSS was copied.

## What Changed (Stage 1.3 & Stage 3 UI)
- Added dependencies: `recharts`, `jspdf`.
- Added Next.js rewrite in `next.config.mjs`: `/interview-api/:path*` → `${INTERVIEW_API_ORIGIN || 'http://localhost:8000'}/api/:path*`.
- Added `.env.example` documenting `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_INTERVIEW_API_URL`, `INTERVIEW_API_ORIGIN`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`.
- Added TypeScript interview contracts (`src/types/interview.ts`) matching `interview/app/models/schemas.py` and `GET /api/v1/student/evidence`.
- Added `src/lib/interview-api.ts`: dedicated axios client using NextAuth `accessToken` Bearer interceptor, retrying only network/502/503/504 errors on GET, `/batch-questions`, and `/report` (max 2 retries).
- Ported logic utilities as TypeScript: `src/lib/interview/delivery.ts` (observable filler words & WPM only), `src/lib/interview/storage.ts` (SSR-safe `localStorage`).
- Ported hooks as TypeScript: `src/hooks/interview/useInterview.ts`, `useSpeechRecognition.ts`, `useTTS.ts`.
- Built P1-styled interview components under `src/components/interview/`: `AnalysisCard`, `ErrorBanner`, `FeedbackCard`, `QuestionBank`, `ReportTimeline`, `ResumeDropzone`, `ScoreChart`, `SpeechButton`, `TranscriptPane`.
- Added 4 routes under `src/app/(dashboard)/interview/`:
  - `/interview/setup` — resume + role upload, category selector, and Phase 1 evidence gate (links to `/student/profile` and `/ai/resume` when no resume and no integrations exist).
  - `/interview/session` — live session room with voice/text input, TTS, feedback, question bank, and `"Questions based on your verified profile"` evidence chips banner.
  - `/interview/report` — scores, `ScoreChart`, `ReportTimeline`, executive summary, and PDF export via `jspdf`.
  - `/interview/progress` — past sessions list and score trend chart.
- Added `"Interview"` link to `src/components/dashboard/Sidebar.tsx` (student role) and an AI Mock Interview CTA card on `src/app/(dashboard)/student/page.tsx`.
- Added `studentService.getEvidence()` in `src/services/student.service.ts`.
- Handled `401` (redirect to `/login`) and `503` (friendly retry banner) on all new pages.

## How to Run
```powershell
npm install
npm run dev   # http://localhost:3000
```

## Known Issues
- `next build` compiles cleanly and `tsc --noEmit` passes with 0 errors.
- Full `npm run lint` reports pre-existing `@typescript-eslint/no-explicit-any` / `no-unused-vars` errors in untouched legacy P1 pages (`hod/*`, `student/*`, `Navbar.tsx`, `student.service.ts`). Those are tracked in `track2hire-backend/BACKLOG.md`.
- Note: replaced `Github` icon import with `GitBranch` in `/interview/setup` because `lucide-react` v1.8.0 removed the `Github` icon.
