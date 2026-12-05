# Deploying CodeNexa

None of this could be run in the environment where CodeNexa was built (no Docker, no internet). Every command is standard, but do the go-live checklist at the end on your own server before you invite learners.

**What runs where:** one Node server (the API, which also serves the built website) + PostgreSQL + the code runner (`sandbox/`, needs Docker) + a web server in front for HTTPS. For a small launch one Ubuntu VPS (2 GB RAM) is enough.

## 1. Before you start
- A domain name pointing at the server, and ports 80 and 443 open. Nothing else should be open to the internet (not 4000, not 4100, not 5432).
- Make two secrets: `openssl rand -hex 32` for `JWT_SECRET`, and another for `SANDBOX_TOKEN`. Never commit them.
- Run `npm run test:all` and `npm run build` on your own computer first. Both must pass.

## 2. Option A: Docker Compose (recommended)
1. Install Docker on the server and copy the project there.
2. Create a file called `.env` next to `docker-compose.yml`:
   ```
   DB_PASSWORD=a-long-random-password
   JWT_SECRET=<openssl rand -hex 32>
   APP_URL=https://learn.example.com
   SANDBOX_URL=http://host.docker.internal:4100
   SANDBOX_TOKEN=<another long random secret>
   ```
   (Optional: `VAPID_*` keys from `npm run vapid`, and SMTP settings for password reset emails, see `docs/PHASE8_SETUP.md`.)
3. `docker compose up -d --build`, then create the tables: `docker compose run --rm app node db/migrate.js`.
4. Existing accounts? `docker compose run --rm -v "$PWD/server/data:/app/server/data:ro" app node db/migrate.js --import-users` (copies them, never changes the file).
5. HTTPS: install Caddy and use this whole config file, which gets and renews the certificate by itself:
   ```
   learn.example.com {
       reverse_proxy 127.0.0.1:4000
   }
   ```
   (nginx works too: `proxy_pass http://127.0.0.1:4000;` plus `proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme;` and certbot for the certificate.)
6. The code runner runs on the host, not in compose, because it needs Docker access. `docker pull python:3.12-alpine`, then run `sandbox/server.js` as a systemd service (section 4) with `SANDBOX_HOST=172.17.0.1` so only Docker containers on this machine can reach it. Check the address with `docker network inspect bridge` and block port 4100 in the firewall.

## 3. Option B: no containers for the app (Node + systemd)
1. Install Node 22, PostgreSQL 16 and Docker. Create the database and a user.
2. In the project folder: `npm install && npm run build`, then `cd server && npm install --omit=dev`.
3. Create `server/.env` (see `server/.env.example`) with `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `APP_URL`, `TRUST_PROXY=1`, `SANDBOX_URL=http://127.0.0.1:4100`, `SANDBOX_TOKEN`. Then `npm run db:migrate` (and `npm run db:import` if you have accounts).
4. Run the API as a service, for example `/etc/systemd/system/codenexa-api.service`:
   ```
   [Unit]
   Description=CodeNexa API
   After=network.target postgresql.service
   [Service]
   WorkingDirectory=/opt/codenexa/server
   EnvironmentFile=/opt/codenexa/server/.env
   ExecStart=/usr/bin/node index.js
   Restart=always
   User=codenexa
   [Install]
   WantedBy=multi-user.target
   ```
   `sudo systemctl enable --now codenexa-api`. Put Caddy or nginx in front, as in step 5 above.

## 4. The code runner service (both options)
```
[Unit]
Description=CodeNexa code runner
After=docker.service
Requires=docker.service
[Service]
WorkingDirectory=/opt/codenexa/sandbox
Environment=SANDBOX_TOKEN=<same secret as the API>
Environment=SANDBOX_HOST=127.0.0.1
ExecStart=/usr/bin/node server.js
Restart=always
User=sandboxrunner
[Install]
WantedBy=multi-user.target
```
`sandboxrunner` is a dedicated account in the `docker` group. Membership of that group is equal to root on the machine, so use nothing else on that account, and for a public launch with many learners run the sandbox on its own VM.

## 5. Go-live checklist
1. `https://your-domain/api/health` shows `"storage":"postgres"`, `"codeRunner":true` (and `"backgroundReminders":true` if you set the VAPID keys). The API log shows no `[production warning]` lines.
2. Register a new account, log out through the popup, log back in.
3. Forgot Password: with no SMTP configured in production the page says recovery is not set up (that is correct and safe). Set the SMTP values, then test a real reset email.
4. Pass a day's Easy challenge: XP, streak and the next day unlock.
5. Run the five code runner safety checks in `docs/PHASE8_SETUP.md`.
6. Open the site, press F12, look at the Console while you click around. In report-only mode it lists anything the Content Security Policy would block. If it stays clean, set `CSP_MODE=enforce` and restart. Fix anything listed before enforcing.
7. Once HTTPS works everywhere, set `HSTS=on` and restart.
8. Test on a real phone: the logout popup, lesson text, library, settings.
9. Back up (section 6) and test a restore on a spare database before launch.

## 6. Backups
- PostgreSQL: a daily cron job such as `pg_dump "$DATABASE_URL" | gzip > /backups/codenexa-$(date +%F).sql.gz` (compose: `docker compose exec -T db pg_dump -U codenexa codenexa | gzip > ...`). Keep copies on a different machine, and delete old ones on a schedule.
- Restore into an empty database: `gunzip -c file.sql.gz | psql "$DATABASE_URL"`.
- JSON file mode: copy the `server/data` folder.

## 7. Updating and rolling back
1. Back up. 2. Get the new files. 3. `npm run test:all && npm run build`. 4. `npm run db:migrate` (safe to repeat: it only creates what is missing). 5. Restart the API (and the sandbox if `sandbox/` changed). 6. Check `/api/health`.
To roll back: put the previous files back, rebuild and restart. Database tables only grow between versions, so older code keeps working with them.
