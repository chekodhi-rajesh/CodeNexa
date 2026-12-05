# Phase 8 setup: database, code runner, background reminders

Everything below is optional and off by default. With none of it set up, CodeNexa works exactly as before (JSON file storage, Difficult level says the runner is not set up, reminders while the site is open).

## 1. PostgreSQL database
1. Create an empty database, for example `createdb codenexa`.
2. In `server/.env` set `DATABASE_URL=postgres://user:password@localhost:5432/codenexa` (and `DATABASE_SSL=true` for most hosted databases).
3. `cd server && npm install && npm run db:migrate` creates the tables.
4. `npm run db:import` copies the accounts from `server/data/users.json` into the database (passwords, XP, progress, settings). It never changes or deletes `users.json`, and it skips accounts that already exist. Keep a copy of `server/data` as a backup anyway.
5. Start the API (`npm run dev`). The first lines must say `storage: postgres`.
6. To go back: remove `DATABASE_URL` and restart. Accounts created while on PostgreSQL are not copied back to the file.

## 2. Secure code runner (Difficult level)
Learner code is **never** run by the API. A separate small service starts a locked-down Docker container for every test: no network, 64 MB memory, half a CPU, 32 processes, 5 CPU seconds, 6 second limit, read-only disk, no extra Linux powers, unprivileged user, 64 KB of output.
1. Install Docker on the machine that will run the sandbox, then `docker pull python:3.12-alpine`.
2. Pick a long secret and start it: `cd sandbox && SANDBOX_TOKEN=your-long-secret node server.js` (it listens on 127.0.0.1:4100 only).
3. In `server/.env` set `SANDBOX_URL=http://127.0.0.1:4100` and the same `SANDBOX_TOKEN`, then restart the API. The startup line says `code runner: configured`.
4. Security notes: anyone who can use Docker is effectively root on that machine, so run the sandbox as a dedicated account, never expose port 4100 to the internet, and for a public website put it on its own machine or VM. For stronger isolation install gVisor and start it with `SANDBOX_RUNTIME=runsc`.
5. Manual safety checks (each must fail safely, with the page showing a failed test and a reason): `import urllib.request; urllib.request.urlopen("http://example.com")` (no network), `while True: pass` (time limit), `while True: print("x")` (too much output), `x = "a" * 10**9` (memory), `import os; os.system(":(){ :|:& };:")` (process limit).

## 3. Background reminders (browser closed)
1. `cd server && npm run vapid` prints three lines. Paste them into `server/.env` (keep the private key secret) and restart. The startup line says `alarm scheduler running`.
2. Learners open Settings, switch the alarm on, save it, then click "Turn on background reminders" on each device.
3. The server checks every minute and sends one reminder per learner per day, at their own local time (their time zone is saved with the alarm).
4. Run only one API copy with the scheduler (`ALARM_SCHEDULER=off` on the others).
5. Limits you cannot remove: push needs HTTPS (or localhost); a sound cannot be forced; a reminder is not guaranteed when the device is off, offline, in battery saver or Do Not Disturb; some desktop browsers do not receive push after they are completely quit; on iPhone and iPad it works only for a site added to the Home Screen (iOS 16.4 or newer).

## All new settings
| Setting | Where | What it does |
|---|---|---|
| `DATABASE_URL`, `DATABASE_SSL`, `DATABASE_POOL_MAX` | server/.env | PostgreSQL instead of the JSON file |
| `SANDBOX_URL`, `SANDBOX_TOKEN` | server/.env | Where the API finds the code runner, and the shared secret |
| `SANDBOX_TOKEN`, `SANDBOX_HOST`, `SANDBOX_PORT`, `SANDBOX_CONCURRENCY`, `SANDBOX_IMAGE`, `SANDBOX_RUNTIME`, `SANDBOX_TIMEOUT_MS` | environment of `sandbox/server.js` | Runner secret, address, parallel runs (default 2), Docker image, optional gVisor, time limit |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `ALARM_SCHEDULER` | server/.env | Background reminders |
