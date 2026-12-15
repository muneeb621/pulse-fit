# PulseFit

**Train smarter. Live stronger.**

A product by **Rylen** · Built by **Team Rylen**

PulseFit is a full-stack fitness tracker that brings training, nutrition, body progress, goals and community into one polished workspace. It is built as a production-quality reference app: React on the front end, an Express MVC API, and MongoDB with Atlas-primary / local-fallback connectivity.

![Stack](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react&logoColor=white)
![Stack](https://img.shields.io/badge/Express-MVC-111?style=flat-square&logo=express&logoColor=white)
![Stack](https://img.shields.io/badge/MongoDB-Atlas%20%2B%20local-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Stack](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)

---

## Why it exists

Most fitness apps either look like a spreadsheet or stop at logging. PulseFit covers the full loop:

- **Log** workouts, meals, water and body check-ins in seconds.
- **Understand** the patterns through dashboard cards, analytics and charts.
- **Act** with goals, reminders and streaks.
- **Share** wins and questions with a community of members.
- **Export** the proof as CSV or a branded PDF.

Everything is backed by a validated REST API with authentication, rate limiting and per-user data isolation.

---

## Feature tour

| Area | What you get |
|---|---|
| **Authentication** | Register, login, logout, password change. JWT in an httpOnly cookie with Bearer support, bcrypt hashing (cost 12), rate-limited credential routes. |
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
| **Support** | Contact form, FAQ, ticket history with replies and status. |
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

**Testing**
- Jest, Supertest, mongodb-memory-server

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
| Demo member | Alex Carter | `demo@pulsefit.app` |
| Member | Maya Lin | `maya@pulsefit.app` |
| Member | Jordan Blake | `jordan@pulsefit.app` |
| Member | Sofia Reyes | `sofia@pulsefit.app` |
| Member | Marcus Johnson | `marcus@pulsefit.app` |
| Member | Priya Nair | `priya@pulsefit.app` |
| Member | Elena Rossi | `elena@pulsefit.app` |
| Member | Daniel Kim | `daniel@pulsefit.app` |
| **Admin** | Rylen (owner) | `admin@pulsefit.app` |

The admin password is `Admin@1234`.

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
│   │   ├── config/             # Env, logger, database connection
│   │   ├── controllers/        # HTTP handlers
│   │   ├── middleware/         # Auth, validation, errors, upload, limits
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # Route definitions
│   │   ├── services/           # Analytics, notifications, tokens
│   │   ├── utils/              # Response, dates, nutrition, CSV
│   │   └── seed/               # Demo dataset generator
│   ├── tests/                  # Integration tests
│   └── scripts/smoke.js        # Live API smoke test
├── docs/                       # Plan, architecture, API contract, setup, testing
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
| `POST` | `/api/auth/register`, `/api/auth/login` | Create account / sign in |
| `GET/PUT` | `/api/users/me` | Read / update profile |
| `GET/POST` | `/api/workouts` | List / create workouts |
| `GET/POST` | `/api/nutrition` | Day view / log food |
| `GET/POST` | `/api/progress` | List / log body check-ins |
| `GET` | `/api/dashboard` | Dashboard aggregate |
| `GET` | `/api/analytics/{workouts,nutrition,progress}` | Analytics |
| `GET` | `/api/reports/summary` | Report summary |
| `GET` | `/api/reports/export` | CSV export |
| `GET/POST` | `/api/community/posts` | Community feed / create post |
| `GET` | `/api/search?q=` | Global search |

The full contract, parameters and examples are in [`docs/API.md`](docs/API.md).

---

## Testing

```bash
npm test
```

The suite spins up an in-memory MongoDB, exercises real HTTP routes through Supertest, and covers:

- Health and 404 behaviour
- Registration, duplicate handling, login by email/username, session protection, password change
- Workout CRUD, validation, filtering, pagination, metadata, completion notifications and cross-user isolation
- Nutrition CRUD, aggregation, water tracking, ranges, presets and cross-user isolation

See [`docs/TESTING.md`](docs/TESTING.md) for strategy and troubleshooting.

---

## Production notes

```bash
npm run build
npm run start:prod
```

Express serves the built SPA from `client/dist`, with SPA fallback for client routes. Before deploying:

- Set a strong, unique `JWT_SECRET`.
- Set `NODE_ENV=production`.
- Set `MONGODB_URI` to your Atlas cluster and restrict network access.
- Set `CLIENT_URL` and, if needed, `CORS_ORIGINS`.
- Serve over HTTPS so the `secure` auth cookie is sent.
- Use a process manager or container orchestrator; the server handles `SIGTERM`/`SIGINT` gracefully.

---

## Product ownership

PulseFit is a product of **Rylen**, designed, engineered and maintained by **Team Rylen**. The public product site, application shell, admin console, API and documentation are all owned by the same team.

- **Owner:** Rylen — Founder & Product Owner
- **Studio:** Team Rylen — product strategy, design, engineering and delivery

---

## Documentation

| Document | Contents |
|---|---|
| [`PulseFit_Product_Dossier.docx`](PulseFit_Product_Dossier.docx) | 18-page cinematic product dossier — also as [PDF](PulseFit_Product_Dossier.pdf) |
| [`docs/presentation/`](docs/presentation/) | Editable deck source, screenshots and build scripts |
| [`docs/PLAN.md`](docs/PLAN.md) | Scope, requirement traceability, phases, decisions |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | MVC layers, data model, security, frontend structure |
| [`docs/API.md`](docs/API.md) | Full API contract |
| [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) | Page-by-page user guide and FAQ |
| [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | Timed script for recording the demo video |
| [`docs/SETUP.md`](docs/SETUP.md) | Detailed local setup, Atlas, troubleshooting |
| [`docs/TESTING.md`](docs/TESTING.md) | Test strategy, coverage and commands |
| [`docs/PROGRESS.md`](docs/PROGRESS.md) | Delivery status |

---

## License

© 2026 Rylen · Team Rylen. Private sample project. Use it as a reference and adapt it freely for your own learning.
