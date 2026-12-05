# CodeNexa testing report (registration, recovery, logout, Function Library)

## Automated tests that were run (all passed)
| Check | Result |
|---|---|
| Server tests (`cd server && npm test`) | 39 passed, 0 failed |
| Page-logic tests (`npm run test:data`) | 10 passed, 0 failed |
| Function Library examples and practice answers run in real Python 3.12 | 139 entries, 154 checks, 0 mismatches |
| Question bank answers and lesson examples run in real Python (unchanged from before) | 500 and 175 checks, 0 mismatches |
| Syntax check of all 46 frontend files with the TypeScript parser (JSX aware) | 0 problems |
| Every import in the frontend resolves to a real file | yes |
| Course content (all 45 lessons, all question banks, scoring, XP, achievements, syllabus) compared byte for byte with the previous version | 22 files, all unchanged |

## What the tests cover
- Password recovery: unknown email creates nothing; known email gets a link; only a hash of the token is stored; weak password refused and the link kept; made-up, used, replaced and expired links refused; a reset changes only that user's password; the saved value is a hash, not the password; other accounts and their XP and progress are untouched; sessions started before a password change end, but a login right after works.
- Data safety: a corrupt `users.json` makes the server refuse to write instead of replacing it. Writes use a temp file and rename.
- Library: 139 unique entries, 14 non-empty categories, all required fields present, every entry findable by its own name, category and difficulty filters, no-result searches.

## NOT tested here (please check on your computer)
This environment has no internet, so `npm install` could not run. That means:
1. **The production build (`npm run build`) was not run.** Only a syntax check was possible.
2. **The servers were not started, and no browser was opened.** The HTTP routes (`/api/auth/forgot`, `/api/auth/reset`) and every screen were not exercised end to end. Their logic lives in tested service files, and the routes are thin.
3. **Console errors in the browser and in the API terminal could not be checked.**

## Manual checklist
1. Register with a new email. Click the eye icon on password and confirm password: text shows, then hides.
2. Log out: popup appears. Cancel keeps you signed in. "Yes, Logout" signs out and opens Login.
3. Login > Forgot Password? > enter your email > the reset link prints in the API terminal (development mode) > open it > set a new password > log in with it. The old password must stop working.
4. Open the same reset link again: it must say invalid or expired.
5. Try an unknown email on the forgot page: the screen must look the same as for a real email.
6. Library: count shows 139; search "upper"; filter a category and a difficulty; open a card; press Copy code; resize to phone width.
7. Dashboard, roadmap, lessons, challenges and your XP and progress should look exactly as before.
8. `npm run build` in the project folder, and watch both terminals and the browser console (F12) for red errors.


# Phase 8 testing report
## Run and passed
| Check | Result |
|---|---|
| Server tests (`cd server && npm test`) | 75 passed |
| Code runner tests (`cd sandbox && npm test`), including real HTTP requests to the service | 7 passed |
| Page-logic tests (`npm run test:data`) | 20 passed |
| Syntax check of all 54 frontend files, and every import resolves | 0 problems |
| All 45 days' reference solutions for the Difficult level graded through the real grading code (run with local Python, test-only) | 45 of 45 score 100% |
| The same 5 storage checks (insert, duplicates, safe changes, 20 simultaneous changes, alarm list) on the JSON file and on a PostgreSQL stand-in | identical results |
| Course lessons, question banks, scoring, auth, recovery, settings, library, dashboard (28 files) compared with the previous version | unchanged |

## NOT tested here (no Docker, PostgreSQL, internet or browser in this environment)
1. **A real PostgreSQL database.** The JavaScript around it is tested against a stand-in, but the SQL in `schema.sql`, `pgUsers.js` and `resetStore.pg.js` has not been run. Run `npm run db:migrate` and try registering to check it.
2. **Real Docker isolation.** The docker command is checked to contain every safety flag, and the grading is proven, but no container was started. Do the manual safety checks in `docs/PHASE8_SETUP.md`.
3. **Real push delivery** (`web-push`, browser subscription, the service worker receiving a push).
4. **The production build, the live servers and every screen in a browser**, including the new logout popover position.


# Phase 9 testing report (bug fixing and deployment)
## Bugs found and fixed
1. **Logout popup opened on the LEFT side of wide screens.** Cause: an inverted condition in the placement code. It is now a separate, tested function: at every screen width from 1920 to 280 pixels its right edge lines up with the button and it never leaves the screen. A check against the old code confirms it would have failed.
2. **Production safety gaps:** the built site could not be served, secure cookies could not be switched off for local production tests, and there was no shutdown handling. All added (see below).

## New automated checks (all passed)
| Check | Result |
|---|---|
| `npm run test:all` runs all three suites | server 82, code runner 7, page logic 29: all pass |
| Static analysis of 119 source files (undefined names, wrong imports or exports, duplicate declarations) | 0 problems. The checker was proven by a deliberately broken file, which it flagged 3 times |
| Every link in the app points at a real page, every page file is used by the router, the service worker file exists | passed |
| Security headers, Content Security Policy rules, secure-cookie and proxy switches, production warnings | passed |

## Deployment preparation added
Serving the built site from the API (with page refresh support and correct caching), Content Security Policy (starts in report-only mode), optional HSTS, `TRUST_PROXY` and `COOKIE_SECURE` settings, startup warnings in production, graceful shutdown, `Dockerfile`, `docker-compose.yml` (app + PostgreSQL), `.dockerignore`, a GitHub Actions workflow, `docs/DEPLOYMENT.md` (two ways to deploy, HTTPS, backups, updating, go-live checklist) and `docs/MANUAL_TEST_PLAN.md`.

## Still NOT verified here (no Docker, PostgreSQL, internet or browser)
`npm run build`, the Docker image, docker compose, the CI workflow, real HTTPS and proxy behaviour, the CSP in a real browser, and every screen. These are covered by the go-live checklist and the manual test plan.


# Interview section testing report
| Check | Result |
|---|---|
| Question bank: exactly 100 distinct questions, 8 topics, 25 Must-know, every id accepted by the server | passed |
| All 68 interview code examples run in real Python 3.12 (`scripts/verify_interview.py`) | 0 mismatches |
| Search, topic, difficulty, Must-know and Saved filters | passed |
| Mock interview: picks unique questions that match the choices; the page and the server compute the same score in 200 random cases | passed |
| Coding round: all 15 reference solutions pass all of their tests through the real grading code; the page view never exposes solutions or hidden tests | passed |
| Saved questions (add, remove, no duplicates, only valid ids, max 200), mock history (newest 20), coding progress (attempts count, best and solved never go backwards), other users and account data untouched | passed |
| Totals after this section | server 92, code runner 7, page logic 38: all pass; static analysis of 136 files: 0 problems |

Not verified here: the screens in a browser, and running the Coding Round in a real sandbox (no Docker here). Use section H of `docs/MANUAL_TEST_PLAN.md`.
