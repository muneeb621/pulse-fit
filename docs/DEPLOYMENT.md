# Deploying PulseFit — Live Checklist

PulseFit is ready to run live on a three-service stack:

| Layer | Service | What runs there |
| --- | --- | --- |
| Database | **MongoDB Atlas** | Persistent `pulsefit` cluster (M0 free tier works) |
| API | **Railway** | Express MVC server + AI Coach provider chain (`server/`) |
| Web | **Vercel** | Vite/React SPA (`client/`), calling the API |

The repository already contains the deploy configs and the code supports both recommended and
direct connection modes. Atlas can be provisioned and seeded first; the Railway API and Vercel
web project then deploy from the GitHub `main` branch using this checklist. Configure email
delivery (`BREVO_API_KEY` for Brevo's HTTPS API — required on Railway Hobby/Free where outbound
SMTP is blocked — or SMTP on Railway Pro/another host) before announcing the live URL.

---

## 0. Pre-flight (local, 2 minutes)

```bash
npm install
npm run seed -w server     # full reset of local demo data (9 accounts)
npm test                   # 47 tests / 6 suites
npm run build              # client production bundle
```

Confirm no secrets are committed: `server/.env` is git-ignored; only `server/.env.example`
and `client/.env.example` belong in the repository. **Rotate any API keys that were shared
outside the deployment dashboard before going live.**

---

## 1. MongoDB Atlas

1. Create a free **M0** cluster (region closest to the Railway region, e.g. Mumbai or Singapore).
2. **Database Access → Add New Database User** — a dedicated user with read/write access
   (`pulsefit_app`) and a strong generated password.
3. **Network Access** — add `0.0.0.0/0` while testing if Railway has no fixed egress IP; tighten
   later once the Railway outbound IP is known (or use VPC peering on paid tiers).
4. Create the database `pulsefit` and copy the connection string:

   ```text
   mongodb+srv://pulsefit_app:<password>@<cluster>.mongodb.net/pulsefit?retryWrites=true&w=majority
   ```

   Keep the `/pulsefit` database name in the URI.

> PulseFit falls back to local MongoDB only when Atlas is unreachable. In production always
> set `MONGODB_URI`; verify `/api/health` reports `"database":"connected"`.

---

## 2. Railway — API

Create a project from the GitHub repository:

1. **Settings → Source** — point to the repo, branch `main`.
2. **Root Directory** — set to `server` (so `server/railway.json` and `server/package.json`
   are picked up directly).
3. Railway auto-detects Nixpacks and uses `railway.json`:
   - Build: `npm install --omit=dev`
   - Start: `npm start`
   - Health check: `/api/health`
4. **Variables** — add these (see table below). Generate `JWT_SECRET` with
   `openssl rand -hex 32` or a long random string from your password manager.
5. **Settings → Networking** — Generate a public domain, e.g.
   `https://pulsefit-api-production.up.railway.app`. Copy it for Vercel.

### Recommended mode — same-origin via Vercel rewrite (cookies stay `SameSite=Lax`)

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` (Railway injects its own `PORT`; this is only a fallback) |
| `MONGODB_URI` | Atlas URI from step 1 |
| `JWT_SECRET` | long random string |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | `https://<your-app>.vercel.app` |
| `CORS_ORIGINS` | `https://<your-app>.vercel.app` (plus preview URLs, comma-separated) |
| `COOKIE_SAMESITE` | `lax` |
| `COOKIE_SECURE` | `true` (or omit — production forces secure cookies) |
| `GROK_API_KEY` | Groq key (`gsk_…`) — primary AI provider |
| `GROK_BASE_URL` | `https://api.groq.com/openai/v1` |
| `GROK_MODEL` | `openai/gpt-oss-120b` |
| `GROK_TIMEOUT_MS` | `18000` |
| `GROK_REASONING_EFFORT` | `low` |
| `OPENROUTER_API_KEY` | OpenRouter key — secondary AI provider |
| `OPENROUTER_BASE_URL` | `https://openrouter.ai/api/v1` |
| `OPENROUTER_MODEL` | comma-separated free model candidates tried in order |
| `OPENROUTER_TIMEOUT_MS` | `9000` |
| `OPENROUTER_SITE_URL` | `https://<your-app>.vercel.app` |
| `OPENROUTER_SITE_NAME` | `PulseFit` |
| `AI_MAX_OUTPUT_TOKENS` | `340` |
| `SMTP_HOST` | `smtp-relay.brevo.com` (Brevo transactional SMTP; or `smtp.gmail.com`) |
| `SMTP_PORT` | `587` (`465` for Gmail implicit TLS) |
| `SMTP_SECURE` | `false` (`true` when using port `465`) |
| `SMTP_USER` | SMTP login from your provider (Brevo SMTP login) |
| `SMTP_PASS` | SMTP key/password (Brevo SMTP key or Gmail App Password) |
| `BREVO_API_KEY` | Brevo HTTPS API key (`xkeysib-…`) — **recommended on Railway Free/Trial/Hobby**, where outbound SMTP ports are blocked. Takes priority over SMTP when set. |
| `MAIL_FROM_NAME` | `Team Rylen` |
| `MAIL_FROM_EMAIL` | sender address (defaults to `SMTP_USER`; never shown in email body) |
| `OTP_TTL_MINUTES` | `10` |
| `OTP_MAX_ATTEMPTS` | `5` |
| `OTP_RESEND_COOLDOWN_SEC` | `60` |

AI keys are optional: without them the AI Coach automatically falls back to the built-in rule
engine, so the app still works if a key is missing or a provider is rate-limited.

OTP email is **not optional** for real sign-ups and password resets. Production never returns
codes in API responses: if no email transport is configured or delivery fails, the API returns
a safe `503` and logs the failure. On Railway Hobby/Free/Trial, outbound SMTP is blocked, so set
`BREVO_API_KEY` (Brevo HTTPS API) — SMTP alone only works on Railway Pro or another host.
Configure email delivery before announcing the live URL.

### Alternative mode — direct cross-site API (no rewrite)

If the browser calls the Railway URL directly, set on **Railway**:

| Variable | Value |
| --- | --- |
| `CLIENT_URL` | `https://<your-app>.vercel.app` |
| `CORS_ORIGINS` | `https://<your-app>.vercel.app` *(add preview URLs too)* |
| `COOKIE_SAMESITE` | `none` |
| `COOKIE_SECURE` | `true` |

and on **Vercel** (Step 3): `VITE_API_URL=https://pulsefit-api-production.up.railway.app/api`.

> `SameSite=None` cookies are only sent over HTTPS and are more exposed to third-party cookie
> blocking. Prefer the rewrite mode unless you specifically need direct calls (e.g. mobile client).

### First deploy and seed

The seed is a **full reset of application data** (9 accounts, 30 days of activity, community,
tickets). Run it **once** against Atlas after the Railway service is up, from a machine that has
`MONGODB_URI` pointing at Atlas (for example locally with an unsaved `.env` override, or from the
Railway shell if available):

```bash
cd server
MONGODB_URI="mongodb+srv://…" node src/seed/seed.js
```

Never run the seed against a database with real user data you want to keep.

Verify the API:

```bash
curl https://<railway-domain>/api/health
# → { "success": true, "data": { "status": "ok", "database": "connected", … } }
```

---

## 3. Vercel — Web

Import the same repository as a Vercel project:

1. **Root Directory** — `client`.
2. **Framework Preset** — Vite (auto-detected; `client/vercel.json` sets the build command,
   output directory and SPA rewrites).
3. **Environment Variables**:
   - `VITE_API_URL` — leave **empty** for rewrite mode; set to the Railway `/api` URL only for
     direct mode. Vite reads `VITE_*` at build time, so redeploy after changing it.
4. **Recommended: add the API rewrite** so `/api/*` is served from the Vercel domain:
   - In `client/vercel.json`, add a rewrite above the SPA fallback, replacing the Railway domain:

     ```json
     { "source": "/api/:path*", "destination": "https://<railway-domain>/api/:path*" }
     ```

   - Or use a platform-level rewrite in the Vercel dashboard. The browser then only ever talks to
     `https://<your-app>.vercel.app/api` (same-origin, `SameSite=Lax` cookies, no CORS).
5. Deploy. Visit the Vercel URL and run the smoke checks below.

### Environment at a glance

| Where | Key | Rewrite mode (recommended) | Direct mode |
| --- | --- | --- | --- |
| Vercel | `VITE_API_URL` | *(blank)* | `https://<railway-domain>/api` |
| Vercel | `/api/:path*` rewrite | `https://<railway-domain>/api/:path*` | — |
| Railway | `CLIENT_URL`, `CORS_ORIGINS` | `https://<vercel-app>` | `https://<vercel-app>` |
| Railway | `COOKIE_SAMESITE` | `lax` | `none` |
| Railway | `COOKIE_SECURE` | `true` | `true` |

---

## 4. Post-deploy smoke checklist

1. `GET https://<railway-domain>/api/health` → `status: ok`, `database: connected`.
2. Open `https://<your-app>.vercel.app` → landing loads, hero shows **A product by Team Rylen**,
   AI Coach section and WhatsApp `+92 317 0236726` links are visible.
3. Sign in with `demo@pulsefit.app` / `Demo@1234` (display name **Rylen**, team owner) → dashboard loads with charts and the **Open AI Coach** banner.
   - Also verify the OTP flow on the live URL: register a fresh email → branded Team Rylen email arrives with a 6-digit code → verification signs the member in; test “Forgot password?” end to end.
4. Open **AI Coach** → greeting and live snapshot match today’s data. Ask
   “What should I train today?” → answer is short, cites your numbers, and shows a provider
   badge (Groq when configured). Refresh the page — the chat is gone (stateless by design).
5. If Groq is temporarily unavailable, the badge should show **OpenRouter** or **Rule engine**;
   the reply must still be useful and personalised.
6. Sign out, then sign in as `admin@pulsefit.app` / `Admin@1234` → Admin button in the top bar,
   Admin section in the sidebar, `/admin` shows platform stats and the support inbox.
7. Open **Support** → WhatsApp card opens `wa.me/923170236726`; send a test ticket as a member
   and reply to it as the admin.
8. Hard-refresh `/coach` and `/admin` on Vercel → SPA routing works (no 404).
9. Check cookies in DevTools → `token` is `HttpOnly`, `Secure`, `SameSite=Lax` (or `None` in
   direct mode) and scoped to the site.
10. (Recommended) Remove temporary Atlas `0.0.0.0/0` access once Railway egress IPs are fixed.

---

## 5. Operations notes

- **Logs** — Railway deploy logs show the API startup lines, provider fallbacks and seeded counts.
- **Rate limits** — API-wide limiter on `/api`; `/api/ai/chat` has its own 20 req/min per-IP
  limiter (`aiLimiter`) and validates message length (2–1,000 chars) and history size (≤ 12).
- **AI provider health** — if Groq is down the server logs `AI provider groq unavailable` and
  tries OpenRouter models in order, then the rule engine. No user-facing 500s for AI outages.
- **Uploads** — avatars are written to `server/uploads` (ephemeral on Railway). For persistent
  avatars across redeploys, attach a Railway volume mounted at `server/uploads`.
- **Secrets rotation** — rotate `GROK_API_KEY`, `OPENROUTER_API_KEY`, `JWT_SECRET` and the Atlas
  password periodically; update Railway variables and redeploy.
- **Custom domain** — point `app.<domain>` at Vercel and `api.<domain>` at Railway; update
  `CLIENT_URL`, `CORS_ORIGINS` and `OPENROUTER_SITE_URL` accordingly.
- **Rollback** — Railway and Vercel both keep previous deployments; roll back in their dashboards.
  Seed data is a full reset, so take an Atlas snapshot before any schema/data migration.

---

## 6. What is already in the repo

| File | Purpose |
| --- | --- |
| `client/vercel.json` | Vite framework, SPA rewrites (excluding `/api`), asset caching |
| `client/.env.example` | Documents `VITE_API_URL` (blank = local proxy / Vercel rewrite) |
| `server/railway.json` | Nixpacks build, `npm start`, health check `/api/health`, restart policy |
| `server/.env.example` | Every server variable: Atlas, JWT, CORS, cookie policy, Groq, OpenRouter, SMTP and OTP policy |
| `server/src/config/env.js` | Reads and validates all of the above; `COOKIE_SAMESITE`/`COOKIE_SECURE` |
| `docs/SETUP.md` | Local setup and environment reference |
