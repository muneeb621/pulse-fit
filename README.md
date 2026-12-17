# PulseFit

**Train smarter. Live stronger.**

A product by **Team Rylen**

PulseFit is a full-stack fitness tracker that brings training, nutrition, body progress, goals, community and a deeply personalised **AI Coach** into one polished workspace. It is built as a production-quality reference app: React on the front end, an Express MVC API, and MongoDB with Atlas-primary / local-fallback connectivity.

📱 **WhatsApp Team Rylen:** [+92 317 0236726](https://wa.me/923170236726) · ✉️ **Email:** support@pulsefit.app

![Stack](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react&logoColor=white)
![Stack](https://img.shields.io/badge/Express-MVC-111?style=flat-square&logo=express&logoColor=white)
![Stack](https://img.shields.io/badge/MongoDB-Atlas%20%2B%20local-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Stack](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)

---

## Why it exists

Most fitness apps either look like a spreadsheet or stop at logging. PulseFit covers the full loop:

- **Log** workouts, meals, water and body check-ins in seconds.
- **Understand** the patterns through dashboard cards, analytics and charts.
- **Act** with goals, reminders and streaks — or ask the **AI Coach** what to do next.
- **Share** wins and questions with a community of members.
- **Export** the proof as CSV or a branded PDF.

Everything is backed by a validated REST API with authentication, rate limiting and per-user data isolation.

---

## Feature tour

| Area | What you get |
|---|---|
| **Authentication** | Register, login, logout, password change and email OTP verification. JWT in an httpOnly cookie with Bearer support, bcrypt hashing (cost 12), rate-limited credential routes. Branded 6-digit email codes protect sign-up and password resets: HMAC-hashed at rest, 10-minute expiry, single-use, attempt-limited, 60-second resend cooldown and no code disclosure in production. |
| **Profile & preferences** | Avatar upload, bio, body stats, fitness goal, activity level, metric/imperial units, dark/light/system theme, notification preferences, privacy controls, JSON data export, account deletion. |
| **Workouts** | Full CRUD with categories, tags, duration, calories, notes and embedded exercises (sets, reps, weight, distance). Favourites, search, filters, sorting and pagination. |
| **Nutrition** | Daily meal logging (breakfast/lunch/dinner/snack), calories and macros, water tracking, food presets, per-day and date-range views, calculated calorie/macro targets. |
| **Progress** | Weight, body-fat %, resting heart rate, seven body measurements, custom performance metrics and mood notes. Trend charts and history table. |
| **Dashboard** | Today's calories, macros, water, workout streak, weekly activity, 30-day weight change, active goals, recent workouts/meals and upcoming reminders. |
| **Analytics** | Training frequency, volume, category mix, most-trained exercises, personal records; nutrition averages, macro split, meal distribution and top foods; weight, measurement and performance trends. |
| **Goals** | Weight, strength, endurance, nutrition, habit and custom goals with progress percentages, deadlines, completion/archive flows and celebration notifications. |
| **Community** | Post feed with tags, search, sorting, likes, replies, delete, public profiles, followers/following and suggested members. |
| **Notifications** | In-app centre with unread counts, mark-one/mark-all read, deep links and deletion. |
| **Reminders** | Recurring nudges by type, time and weekday, with enable/disable toggles. |
| **Reports** | Date-range summary, workout detail table, CSV export for workouts/nutrition/progress and a client-side branded PDF. |
| **AI Coach** | `/coach` — personalised chat grounded in live member data (targets, streak, recent workouts, 7-day nutrition and hydration, weight trend, active goals) and a 30-document curated evidence library with BM25 retrieval. Provider chain: **Groq → OpenRouter → built-in rule engine**. Short, precise answers with provider badge, sources and latency; stateless (chats are not stored in MongoDB). |
| **Support** | Contact form, FAQ, ticket history with replies and status, and direct WhatsApp contact for Team Rylen (+92 317 0236726). |
| **UX** | Dark-first athletic design, glass cards, lime→aqua accents, Sora + Inter typography, motion, skeletons, empty/error states, toasts, confirm dialogs, keyboard focus rings and a mobile bottom nav. |

A complete requirement-to-implementation map lives in [`docs/PLAN.md`](docs/PLAN.md).

---

## Tech stack

**Client**
- React 18 (JavaScript only), Vite 6, React Router 6
- Tailwind CSS 3.4 with CSS-variable theming
- Framer Motion, Recharts, lucide-react, react-hot-toast, date-fns
- Axios, jsPDF + jspdf-autotable

**Server**
- Node.js + Express 4, MVC layering
- Mongoose 8 / MongoDB (Atlas or local)
- JWT, bcryptjs, helmet, CORS allow-list, compression, express-rate-limit
- express-validator, multer, winston, morgan
- AI Coach: Node `fetch` provider adapters (Groq + OpenRouter), custom BM25 retriever, deterministic rule engine fallback

**Testing**
- Jest, Supertest, mongodb-memory-server — 47 tests across 6 suites (incl. OTP security, AI Coach provider chain, RAG, live context and safety)

**Deployment**
- MongoDB Atlas (database) · Railway (API, `server/railway.json`) · Vercel (web, `client/vercel.json`) — see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

---

## Quick start

### Prerequisites

- Node.js **18+** (tested on Node 24)
- MongoDB running locally **or** a MongoDB Atlas connection string

### 1. Install

```bash
npm install
```

Workspaces install both `client` and `server` dependencies from the repository root.

### 2. Configure

```bash
# Windows PowerShell
Copy-Item server/.env.example server/.env

# macOS / Linux
cp server/.env.example server/.env
```

The defaults work in development with a local MongoDB at `mongodb://127.0.0.1:27017/pulsefit`. To use Atlas, set `MONGODB_URI`; PulseFit tries Atlas first and automatically falls back to the local URI if Atlas is unreachable.

To enable the AI Coach providers, add `GROK_API_KEY` (primary) and/or `OPENROUTER_API_KEY` (fallback) to `server/.env`. Keys are optional — without them, the coach answers with the built-in rule engine, which uses the member's live data. `server/.env.example` documents every variable, and `client/.env.example` covers `VITE_API_URL` for split deployments.

For real OTP email delivery, set `BREVO_API_KEY` (Brevo HTTPS API — recommended, and required on Railway Free/Trial/Hobby where outbound SMTP is blocked) or set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` and `SMTP_PASS` in `server/.env` (`server/.env.example` documents both; Gmail SMTP with an App Password also works on hosts that allow SMTP). Locally without an email transport, codes are printed to the server console and returned as `devCode` outside production; production never exposes codes to the client.

### 3. Seed demo data (recommended)

```bash
npm run seed
```

This resets all application data and rebuilds a realistic 30-day dataset for nine accounts: 8 member personas plus an admin. It creates workouts, meals, water logs, progress records, goals, reminders, notifications, community posts and support tickets.

### 4. Run

```bash
npm run dev
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

The Vite dev server proxies `/api` and `/uploads` to Express.

### Demo accounts

All member accounts use the password `Demo@1234`.

| Account | Persona | Email |
|---|---|---|
| Demo member (owner) | Rylen | `demo@pulsefit.app` |
| Member | Maya Lin | `maya@pulsefit.app` |
| Member | Jordan Blake | `jordan@pulsefit.app` |
| Member | Sofia Reyes | `sofia@pulsefit.app` |
| Member | Marcus Johnson | `marcus@pulsefit.app` |
| Member | Priya Nair | `priya@pulsefit.app` |
| Member | Elena Rossi | `elena@pulsefit.app` |
| Member | Daniel Kim | `daniel@pulsefit.app` |
| **Admin** | Team Rylen (shared team account) | `admin@pulsefit.app` |

The admin password is `Admin@1234`. The admin role unlocks the **Admin** button in the top bar, the Admin section in the sidebar and `/admin` (platform stats + support inbox).

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run API and web app together |
| `npm run dev:server` | Run only the API with nodemon |
| `npm run dev:client` | Run only the Vite app |
| `npm run seed` | Rebuild the demo dataset |
| `npm test` | Run the Jest + Supertest integration suite |
| `npm run build` | Production build of the client |
| `npm start` | Start the API (serves `client/dist` when `NODE_ENV=production`) |
| `npm run start:prod` | Build-ready production start (`NODE_ENV=production`) |

---

## Project structure

```
pulsefit/
├── client/                     # React + Vite front end
│   ├── src/
│   │   ├── api/                # Axios client + endpoint map
│   │   ├── components/         # UI primitives, layout, charts, feature modals
│   │   ├── context/            # Auth + theme providers
│   │   ├── hooks/              # Debounce, page title, media query
│   │   ├── pages/              # Route-level screens
│   │   └── utils/              # Formatting, constants, icons, PDF
│   └── vite.config.js
├── server/                     # Express MVC API
│   ├── src/
│   │   ├── ai/                 # AI Coach: context, knowledge (BM25 RAG), prompts, providers, rules, coachService
│   │   ├── config/             # Env, logger, database connection
│   │   ├── controllers/        # HTTP handlers
│   │   ├── middleware/         # Auth, validation, errors, upload, limits
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # Route definitions
│   │   ├── services/           # Analytics, notifications, tokens
│   │   ├── utils/              # Response, dates, nutrition, CSV
│   │   ├── validators/         # express-validator rule sets
│   │   └── seed/               # Demo dataset generator
│   ├── tests/                  # Integration tests (6 suites, 47 tests)
│   ├── scripts/smoke.js        # Live API smoke test
│   └── railway.json            # Railway deploy config
├── docs/                       # Plan, architecture, API, deployment, setup, testing, viva prep
├── client/vercel.json          # Vercel deploy config
└── package.json                # npm workspaces + root scripts
```

---

## API at a glance

All responses use a consistent envelope:

```json
{ "success": true, "data": { }, "meta": { } }
```

```json
{ "success": false, "message": "Please check the highlighted fields.", "errors": [{ "field": "email", "message": "Enter a valid email address." }] }
```

Core routes:

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create account, send verification OTP |
| `POST` | `/api/auth/verify-email`, `/api/auth/resend-otp` | Verify email with 6-digit code / request a new code |
| `POST` | `/api/auth/login` | Sign in (unverified accounts receive `EMAIL_NOT_VERIFIED`) |
| `POST` | `/api/auth/forgot-password`, `/api/auth/reset-password` | Request reset OTP / set a new password |
| `GET/PUT` | `/api/users/me` | Read / update profile |
| `GET/POST` | `/api/workouts` | List / create workouts |
| `GET/POST` | `/api/nutrition` | Day view / log food |
| `GET/POST` | `/api/progress` | List / log body check-ins |
| `GET` | `/api/dashboard` | Dashboard aggregate |
| `GET` | `/api/analytics/{workouts,nutrition,progress}` | Analytics |
| `GET` | `/api/reports/summary` | Report summary |
| `GET` | `/api/reports/export` | CSV export |
| `GET/POST` | `/api/community/posts` | Community feed / create post |
| `GET` | `/api/ai/status` | AI Coach status, greeting, suggested prompts, live snapshot |
| `POST` | `/api/ai/chat` | Stateless AI Coach chat (Groq → OpenRouter → rule engine) |
| `GET` | `/api/search?q=` | Global search |

The full contract, parameters and examples are in [`docs/API.md`](docs/API.md).

---

## Testing

```bash
npm test
```

The suite spins up an in-memory MongoDB, exercises real HTTP routes through Supertest, and covers:

- Health and 404 behaviour
- Registration (two-step: account created unverified + hashed OTP), duplicate handling, login by email/username, unverified-login gate, email verification, OTP lockout after five wrong attempts, resend cooldown and code rotation, single-use enforcement, forgot/reset password without account enumeration, session protection, password change
- OTP email rendering: Team Rylen branded HTML + text, output escaping, expiry copy and no sender-address/markup leakage
- Workout CRUD, validation, filtering, pagination, metadata, completion notifications and cross-user isolation
- Nutrition CRUD, aggregation, water tracking, ranges, presets and cross-user isolation
- Feedback tickets, admin moderation, replies and role enforcement
- AI Coach: auth + validation, live context personalisation, BM25 knowledge retrieval, Groq success, Groq → OpenRouter fallback, all-providers-down → rule engine fallback, bounded history, prompt-injection resistance and safety red flags

**47 tests across 6 suites**, all green. See [`docs/TESTING.md`](docs/TESTING.md) for strategy and troubleshooting.

---

## Production notes

```bash
npm run build
npm run start:prod
```

Express serves the built SPA from `client/dist` in single-service mode, with SPA fallback for client routes. Before deploying:

- Set a strong, unique `JWT_SECRET`.
- Set `NODE_ENV=production`.
- Set `MONGODB_URI` to your Atlas cluster and restrict network access.
- Configure email delivery for verification and password-reset codes: set `BREVO_API_KEY` (Brevo HTTPS API, works on Railway Hobby/Free where SMTP is blocked) or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (on a host that allows outbound SMTP), plus `MAIL_FROM_NAME` and `MAIL_FROM_EMAIL`. In production, OTP mail failures return a safe `503`; the API refuses to fake delivery.
- Set `CLIENT_URL` and, if needed, `CORS_ORIGINS`.
- Serve over HTTPS so the `secure` auth cookie is sent.
- Add `GROK_API_KEY` / `OPENROUTER_API_KEY` for the AI Coach (optional — the rule engine is the final fallback).
- Use a process manager or container orchestrator; the server handles `SIGTERM`/`SIGINT` gracefully.

### Going live — Atlas + Railway + Vercel

Deploy configs are included: `server/railway.json` (Nixpacks build, `/api/health` check), `client/vercel.json` (Vite SPA rewrites) and `client/.env.example`. The recommended topology keeps the browser same-origin through a Vercel `/api/*` rewrite to Railway (`COOKIE_SAMESITE=lax`); direct cross-site calls are also supported with `VITE_API_URL` + `COOKIE_SAMESITE=none` + HTTPS.

Step-by-step variables, seed instructions and the post-deploy smoke checklist are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Product ownership

PulseFit is a product of **Team Rylen** — a four-person team led by Rylen (founder & team lead) that designs, engineers, tests and supports the platform end to end. The public product site, application shell, admin console, AI Coach, API and documentation are all owned and maintained by Team Rylen.

- **Product & strategy** — roadmap, release decisions and the member experience.
- **Engineering & AI** — React client, Express MVC API, MongoDB data, AI Coach and security.
- **Quality & support** — automated tests, smoke verification, documentation and direct member support.

The seeded admin account (`admin@pulsefit.app`) is the team's shared product account. For help, message Team Rylen on WhatsApp at **+92 317 0236726** ([wa.me/923170236726](https://wa.me/923170236726)), email support@pulsefit.app, or send a ticket from the Support page.

---

## Documentation

| Document | Contents |
|---|---|
| [`PulseFit_Product_Dossier.docx`](PulseFit_Product_Dossier.docx) | 19-page cinematic product dossier — also as [PDF](PulseFit_Product_Dossier.pdf) |
| [`docs/presentation/`](docs/presentation/) | Editable deck source, screenshots and build scripts |
| [`docs/PLAN.md`](docs/PLAN.md) | Scope, requirement traceability, phases, decisions |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | MVC layers, data model, security, frontend structure |
| [`docs/API.md`](docs/API.md) | Full API contract |
| [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) | Page-by-page user guide and FAQ |
| [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | Timed script for recording the demo video |
| [`docs/SETUP.md`](docs/SETUP.md) | Detailed local setup, Atlas, troubleshooting |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Live deployment checklist: Atlas + Railway + Vercel, env vars, smoke checks |
| [`docs/TESTING.md`](docs/TESTING.md) | Test strategy, coverage and commands |
| [`docs/PROGRESS.md`](docs/PROGRESS.md) | Delivery status |
| [`ques.md`](ques.md) | 200+ viva / presentation Q&A prep |

---

## License

© 2026 Team Rylen. Private sample project. Use it as a reference and adapt it freely for your own learning.
