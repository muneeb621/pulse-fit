# PulseFit — Setup Guide

This guide walks through local development, MongoDB options, demo data, production builds and common problems.

---

## 1. Prerequisites

| Requirement | Notes |
|---|---|
| **Node.js 18+** | Node 24 is what the project was verified on. Check with `node -v`. |
| **npm 9+** | Ships with modern Node. The repo uses npm workspaces. |
| **MongoDB** | Either a local service or an Atlas cluster. The app falls back to local automatically. |

No global CLI tools are required.

---

## 2. Install dependencies

From the repository root:

```bash
npm install
```

This installs the root workspace, `client/` and `server/` in one pass. You do not need to run `npm install` inside each folder.

---

## 3. Environment configuration

Copy the example file:

```powershell
# Windows PowerShell
Copy-Item server/.env.example server/.env
```

```bash
# macOS / Linux
cp server/.env.example server/.env
```

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | `production` enables secure cookies, disables dev logging, and serves the built SPA. |
| `PORT` | `5000` | API port. |
| `CLIENT_URL` | `http://localhost:5173` | Primary allowed CORS origin. |
| `MONGODB_URI` | *(empty)* | Atlas connection string. Tried first when present. |
| `MONGODB_LOCAL_URI` | `mongodb://127.0.0.1:27017/pulsefit` | Local fallback database. |
| `JWT_SECRET` | dev-only value | **Must** be a long random string in production. |
| `JWT_EXPIRES_IN` | `7d` | Session lifetime. |
| `CORS_ORIGINS` | *(empty)* | Comma-separated extra allowed origins (e.g. Vercel preview URLs). |
| `COOKIE_SAMESITE` | `lax` | `lax` for same-origin (incl. Vercel rewrite → Railway); `none` only for direct cross-site API calls, which also requires HTTPS. |
| `COOKIE_SECURE` | auto | Forced `true` in production; can be set explicitly. |
| `GROK_API_KEY` | *(empty)* | Primary AI Coach provider key (`gsk_…`). Optional. |
| `GROK_MODEL` | `openai/gpt-oss-120b` | Groq model. |
| `GROK_TIMEOUT_MS` | `18000` | Groq request timeout. |
| `OPENROUTER_API_KEY` | *(empty)* | Secondary AI Coach provider key. Optional. |
| `OPENROUTER_MODEL` | two free models | Comma-separated candidates tried in order. |
| `OPENROUTER_TIMEOUT_MS` | `9000` | Per-model timeout. |
| `AI_MAX_OUTPUT_TOKENS` | `340` | Caps answer length. |
| `BREVO_API_KEY` | Brevo HTTPS API key (`xkeysib-…`) — **recommended** for OTP email on Railway Free/Trial/Hobby, where outbound SMTP ports are blocked. Takes priority over SMTP when set. |
| `SMTP_HOST` | `smtp-relay.brevo.com` | SMTP server for OTP delivery (used only when `BREVO_API_KEY` is empty; Gmail: `smtp.gmail.com`; needs Railway Pro). |
| `SMTP_PORT` | `587` | SMTP port (587 with STARTTLS for Brevo; 465 for implicit TLS e.g. Gmail). |
| `SMTP_SECURE` | `false` | Implicit TLS flag (`false` on port 587; `true` on port 465). |
| `SMTP_USER` | *(empty)* | SMTP login shown by your provider (Brevo SMTP login). |
| `SMTP_PASS` | *(empty)* | SMTP key/password (Brevo SMTP key or Gmail App Password). |
| `MAIL_FROM_NAME` | `Team Rylen` | Visible sender name on OTP emails. |
| `MAIL_FROM_EMAIL` | *(empty → SMTP_USER)* | Sender envelope address on OTP emails. |
| `OTP_TTL_MINUTES` | `10` | One-time code lifetime. |
| `OTP_MAX_ATTEMPTS` | `5` | Wrong-code attempts before lockout. |
| `OTP_RESEND_COOLDOWN_SEC` | `60` | Minimum seconds between code sends per email + purpose. |

The server loads `server/.env` explicitly, so it works no matter which directory you start it from. The client reads `client/.env` (`VITE_API_URL`, optional) — leave it blank locally because Vite proxies `/api` to port 5000.

**AI Coach keys are optional.** Without them (or when a provider is down or rate-limited), the coach falls back to OpenRouter and then to a built-in rule engine that answers from the member's live data.

**An email transport is required for real OTP delivery in production.** Set `BREVO_API_KEY` to send over Brevo's HTTPS API (works on every Railway plan, including Hobby/Free where outbound SMTP is blocked), or configure SMTP on Railway Pro / another host. Verification and password-reset codes are emailed with Team Rylen branding. Without either, local development logs the code to the server console (and exposes `devCode` in API responses outside production); production never returns codes and surfaces a safe `503` if mail cannot be sent.

> **Production guard:** the server refuses to start with `NODE_ENV=production` unless `JWT_SECRET` is set.

---

## 4. MongoDB options

### Option A — local MongoDB (default)

Install MongoDB Community Server and make sure the service is running:

```powershell
Get-Service MongoDB
```

If it is stopped:

```powershell
Start-Service MongoDB
```

Leave `MONGODB_URI` blank. The API connects to `mongodb://127.0.0.1:27017/pulsefit`.

### Option B — MongoDB Atlas

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access.
3. Allow your IP address (or `0.0.0.0/0` for a quick demo — not recommended long-term).
4. Copy the connection string and set it in `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pulsefit?retryWrites=true&w=majority
```

PulseFit tries Atlas first. If the cluster is unreachable (network, bad credentials, paused cluster), it logs a warning and falls back to the local URI. This makes demos resilient but means you should check the startup logs to confirm which database is active:

```
[INFO] MongoDB connected (Atlas) → pulsefit
```

or

```
[INFO] MongoDB connected (local) → pulsefit
```

---

## 5. Seed the demo dataset

```bash
npm run seed
```

The seed script:

- **Resets all application data** across every collection, then rebuilds the dataset from scratch (safe to re-run).
- Creates 9 accounts — 8 member personas (led by Rylen, the team owner) and 1 admin — with a consistent social graph.
- Seeds 30 days of varied activity: 135 workouts, 654 nutrition entries, 97 water logs, 77 progress check-ins, 27 goals, 21 reminders, 17 notifications, 10 community posts, 6 feedback tickets and matching engagement.
- Uses deterministic data so the demo looks the same on every machine.

Output confirms the demo credentials:

```
Primary demo: demo@pulsefit.app / Demo@1234  (display name: Rylen, team owner)
Admin:         admin@pulsefit.app / Admin@1234   (Team Rylen shared admin account)
```

> This is a **full reset**: any accounts or records you created in the database are removed. Do not run it against a database that holds real data.

---

## 6. Run the app

### Both services

```bash
npm run dev
```

- Web app: http://localhost:5173
- API: http://localhost:5000
- Health: http://localhost:5000/api/health

### Separately

```bash
npm run dev:server   # nodemon, port 5000
npm run dev:client   # Vite, port 5173
```

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`, so the browser only talks to port 5173.

### Sign in

All member accounts use the password `Demo@1234`.

| Role | Email | Password |
|---|---|---|
| Demo member (Rylen, owner) | `demo@pulsefit.app` | `Demo@1234` |
| Maya Lin | `maya@pulsefit.app` | `Demo@1234` |
| Jordan Blake | `jordan@pulsefit.app` | `Demo@1234` |
| Sofia Reyes | `sofia@pulsefit.app` | `Demo@1234` |
| Marcus Johnson | `marcus@pulsefit.app` | `Demo@1234` |
| Priya Nair | `priya@pulsefit.app` | `Demo@1234` |
| Elena Rossi | `elena@pulsefit.app` | `Demo@1234` |
| Daniel Kim | `daniel@pulsefit.app` | `Demo@1234` |
| **Admin** (Team Rylen shared account) | `admin@pulsefit.app` | `Admin@1234` |

Or create a fresh account at `/register`. Team Rylen can also be reached on WhatsApp at **+92 317 0236726** ([wa.me/923170236726](https://wa.me/923170236726)).

---

## 7. Verify the API

With the server running:

```bash
node server/scripts/smoke.js
```

This logs in as the demo user and checks health, dashboard, workouts, nutrition, progress, goals, notifications, reminders, analytics, reports, community, search and feedback, then creates → updates → deletes a workout and downloads a CSV.

Expected final line:

```
✅ All smoke checks passed
```

---

## 8. Run the tests

```bash
npm test
```

The suite uses `mongodb-memory-server`, so it does **not** touch your development database. The first run downloads a MongoDB binary into the user cache; subsequent runs are fast.

See [`TESTING.md`](TESTING.md) for details.

---

## 9. Production build

```bash
npm run build
npm run start:prod
```

`npm run build` produces `client/dist`. When `NODE_ENV=production`, Express:

- Serves `client/dist` with long-lived asset caching.
- Falls back to `index.html` for client-side routes.
- Keeps `/api` and `/uploads` on their own handlers.
- Uses `secure` cookies, so the app should be served over HTTPS.

The API listens on `PORT` (default `5000`).

### Production checklist

- [ ] `JWT_SECRET` is a long random value.
- [ ] `NODE_ENV=production`.
- [ ] `MONGODB_URI` points to Atlas (or a managed MongoDB).
- [ ] Atlas network access is restricted to your server.
- [ ] `CLIENT_URL` and `CORS_ORIGINS` match the deployed origin.
- [ ] Cookie policy matches the topology: `COOKIE_SAMESITE=lax` for same-origin/Vercel rewrite, `none` + HTTPS for direct cross-site calls.
- [ ] `GROK_API_KEY` and `OPENROUTER_API_KEY` set for the full AI Coach chain (optional — rule engine is the fallback).
- [ ] HTTPS is terminated in front of Express.
- [ ] `server/uploads` is persisted or replaced with object storage.
- [ ] Logs from `server/logs/` are collected/rotated.

> **Going live on Atlas + Railway + Vercel?** Follow the step-by-step runbook, variable tables and post-deploy smoke checklist in [`DEPLOYMENT.md`](DEPLOYMENT.md). The repo ships `server/railway.json`, `client/vercel.json` and `client/.env.example` for this.

---

## 10. Project layout (short)

```
client/          React app (Vite) + vercel.json + .env.example
server/          Express API + railway.json
  src/           ai · config · controllers · middleware · models · routes · services · utils · validators · seed
  tests/         Jest integration tests (6 suites, 47 tests)
  scripts/       smoke.js
docs/            plan, architecture, API, deployment, setup, testing, progress
```

---

## 11. Troubleshooting

### `Unable to connect to MongoDB`

- Confirm the MongoDB service is running (`Get-Service MongoDB`).
- Confirm the local URI and port (`27017` by default).
- If using Atlas, check the password, IP allow-list and that the cluster is not paused.
- Watch the API startup log to see which connection attempt failed.

### `EADDRINUSE: address already in use :::5000`

Another process owns port 5000. Either stop it or set a different `PORT` in `server/.env` and update the Vite proxy target in `client/vite.config.js`.

### The web app loads but API calls fail

- Make sure the API is running on port 5000.
- Open http://localhost:5000/api/health directly.
- Check the browser console/network tab for the failing request.
- If you changed the API port, update the Vite proxy.

### First `npm test` is slow

`mongodb-memory-server` downloads a MongoDB binary on first use. This is normal. If your environment blocks downloads, set `MONGOMS_DOWNLOAD_DIR` to a writable folder or pre-install the binary. As a fallback for local-only work, you can point the tests at a local MongoDB by editing `server/tests/setup.js`, but the default in-memory approach is recommended.

### Login succeeds but the session drops on refresh

- The auth cookie is `httpOnly`. It requires `credentials: true` (already configured in the Axios client and CORS).
- In production, the cookie is `secure`; use HTTPS.
- Check that `CLIENT_URL` matches the browser origin exactly (scheme, host, port).

### Avatar uploads fail

- Maximum size is **2 MB**.
- Allowed types: JPG, PNG, WEBP, GIF.
- Uploads are stored in `server/uploads/` and served at `/uploads/<filename>`.

### Seed data looks stale

Re-run `npm run seed`. It performs a full reset and rebuilds the entire nine-account dataset from scratch.

### Theme does not persist

Theme is stored in `localStorage` (`pulsefit-theme`) and also saved to the user profile when you press **Save preferences** in Settings → Preferences.

---

## 12. Resetting everything

To start from a clean database:

```bash
# Stop the API first, then drop the database (mongosh must be installed)
mongosh pulsefit --eval "db.dropDatabase()"

# Recreate the demo dataset
npm run seed
```

If you only want to reset the demo accounts, `npm run seed` is enough — it already clears every application collection before rebuilding.
