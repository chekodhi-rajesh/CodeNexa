# CodeNexa – Phase 6 (Scoring, Results, Unlocking) + all 45 days of content
Terminal 1 (API):   cd server && cp .env.example .env && npm install && npm run dev
Terminal 2 (site):  npm install && npm run dev      -> http://localhost:5173

Tests: cd server && npm test

## Troubleshooting "Cannot reach the CodeNexa API" / "Server error"
1. The API terminal must show: CodeNexa API on http://localhost:4000
2. Open http://localhost:4000/api/health in a browser. It should show {"ok":true}
3. If a request fails, the real reason is printed in the API terminal (look for [API error]).

## Password recovery (Forgot Password)
- Reset links work for 30 minutes and can be used once. Only a hash of the link token is stored.
- **Development (default):** no email server is needed. When someone asks for a reset, the link is **printed in the API terminal**. Open it in the browser.
- **Real email:** `cd server && npm install nodemailer`, then set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` and `APP_URL` (your site address) in `server/.env`. See `server/.env.example`. This path is written but could not be tested here.
- **Production without SMTP:** the page says recovery is not set up, and no link is shown anywhere.
- After a reset, any older login sessions of that account end.

## Tests
`npm run test:all` runs everything (server 92 tests, code runner 7, page logic 38). See `docs/TESTING_REPORT.md`.

## Phase 7: Achievements, Profile, Settings and the Smart Learning Alarm
- **Achievements** (`/achievements`): 22 badges worked out from your progress (nothing extra is stored), with progress bars, plus an opt-in leaderboard (off by default).
- **Profile** (`/profile`): username, progress, XP, level, streak, best and latest scores, scores by difficulty and earned badges.
- **Settings** (`/settings`): default lesson style, daily study goal, leaderboard choice, the alarm, and change password (needs the current password).
- **Smart Learning Alarm:** pick a time, days and an optional chime. A reminder notification is shown through a service worker (`public/sw.js`).
  - **Works:** while CodeNexa is open in a browser (a background tab or a minimised window is fine).
  - **Cannot work yet:** with the browser fully closed or the computer asleep. That needs Web Push sent by a server scheduler (Phase 8). `sw.js` already handles push messages, so no browser change will be needed then.
  - A website can never force a sound while the browser is closed or the device is in Do Not Disturb. The Settings page explains this to the learner.
  - Notifications need `http://localhost` or HTTPS, and the learner must click Allow.
- Saved settings are stored as an optional `settings` field on each user. Accounts that never save settings keep working with the defaults.

## Phase 8: database, secure code runner, background reminders
- **Logout confirmation** now opens right under the Log out button (a popover with an arrow, a dimmed page behind it, Escape or a click outside to cancel).
- **PostgreSQL** can replace the JSON file: `server/db/schema.sql`, `npm run db:migrate`, `npm run db:import` (copies your accounts, never touches `users.json`).
- **Difficult level** now runs learner code in the separate `sandbox/` service, inside a locked-down Docker container. Score = share of tests passed (the pass mark is 25%). Hidden tests show only pass or fail and a reason.
- **Background reminders** use Web Push and a scheduler in the API (one reminder a day at the learner's local time).
- Setup steps, every setting and the safety checks are in `docs/PHASE8_SETUP.md`. Nothing is required: without any of it the app behaves as before.

## Phase 9: testing and deployment
- `npm run test:all` runs every test. `docs/MANUAL_TEST_PLAN.md` is a 45 minute checklist for you to run in the browser.
- `docs/DEPLOYMENT.md` explains how to launch (Docker Compose, or Node with systemd), HTTPS, backups, updating and a go-live checklist.
- In production the API serves the built website itself (`npm run build` first), so there is one address and no CORS.
- New settings: `TRUST_PROXY`, `COOKIE_SECURE`, `CSP_MODE` (report-only, enforce, off), `HSTS`, `FRONTEND_DIST`.

## Interview section (`/interview`)
- **Question Bank:** the Top 100 Python interview questions in 8 topics, with short model answers and 68 tested code examples. Search, filter by topic and difficulty, show only the 25 Must-know questions, and save questions with a star (saved to your account).
- **Mock Interview:** random questions one at a time (choose topic, level and 5 to 20 questions, optional 2 minute timer). You answer, reveal the model answer, and rate yourself. You get a score, a score per topic and a list to review. The last 20 mock interviews are saved. The score is self-rated, so it is only as honest as the ratings.
- **Coding Round:** 15 classic problems (reverse a string, Two Sum, balanced brackets, Kadane and more) graded against hidden tests in the same secure sandbox as the Difficult level. It needs the code runner (`docs/PHASE8_SETUP.md`). Hint and solution buttons are included.
- The full question list is in `docs/INTERVIEW_QUESTIONS.md`. New data lives in an optional `interview` field on each user record (saved stars, mock history, coding progress); nothing existing is changed.
