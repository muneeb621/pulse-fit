# PulseFit — Architecture

## 1. High level

```
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  React SPA (Vite)            │  /api  │  Express API (MVC)           │
│  React Router · Context      │ ─────► │  routes → controllers →      │
│  Axios · Recharts · Tailwind │ ◄───── │  services → models           │
└──────────────────────────────┘  JSON  └──────────────┬───────────────┘
                                                       │ mongoose
                                          ┌────────────▼────────────┐
                                          │ MongoDB Atlas           │
                                          │  ↳ local mongodb://...  │
                                          │    (automatic fallback) │
                                          └─────────────────────────┘
```

- **Monorepo** with npm workspaces: `client/`, `server/`, `docs/`.
- In development Vite proxies `/api` and `/uploads` to Express (`:5000`) so cookies stay first-party.
- In production Express serves `client/dist` and the API from one origin (simplest secure deployment).

## 2. Backend — MVC layout

```
server/src/
├── config/        env.js · db.js · logger.js
├── models/        Mongoose schemas + indexes + virtuals
├── controllers/   HTTP layer: parse request → call service/model → send envelope
├── services/      reusable domain logic (tokens, analytics, notifications)
├── routes/        endpoint definitions + middleware wiring
├── validators/    express-validator chains
├── middleware/    auth, error, notFound, rateLimits, upload, validate
├── utils/         AppError, asyncHandler, date, csv, pagination
├── seed/          demo data generator
├── app.js         express app (testable, no listen)
└── server.js      bootstrap: DB connect → listen → graceful shutdown
```

### Request lifecycle

```
request
  → helmet / cors / compression / morgan
  → json body parser (1mb)
  → rate limiter
  → route validator chains (express-validator)
  → auth middleware (JWT from httpOnly cookie or Bearer)
  → controller
      → model/service
      → response envelope { success, data, meta }
  → notFound / errorHandler (normalises AppError, Mongoose, JWT errors)
```

### Database fallback

`config/db.js` tries `MONGODB_URI` (Atlas). On failure (timeout / auth / network) it logs a warning and
connects to `MONGODB_LOCAL_URI` (default `mongodb://127.0.0.1:27017/pulsefit`). This means the project
runs out of the box with local MongoDB and in production with Atlas, no code edits.

## 3. Data model (ERD summary)

```
User 1─┬─* Workout ─* exercises (embedded)
       ├─* NutritionEntry
       ├─* Progress (measurements embedded, performance array)
       ├─* Goal
       ├─* Notification
       ├─* Reminder
       ├─* Feedback
       ├─* Post ─* replies (embedded)
       └─* User (followers / following many-to-many)
```

Mongoose models cover 11 collections: the 10 domain collections below plus `otps`, which stores
short-lived HMAC-hashed email verification and password-reset challenges keyed by `email + purpose`.

Key indexes:
- `User`: unique `email`, unique `username`
- `Workout`: `{ user, performedAt: -1 }`, `{ user, category }`, text index on `title/notes/exercises.name`
- `NutritionEntry`: `{ user, date: -1 }`, `{ user, date, mealType }`
- `Progress`: `{ user, date: -1 }`
- `Notification`: `{ user, read, createdAt: -1 }`
- `Post`: `{ createdAt: -1 }`, tags
- `Otp`: `{ email, purpose }` lookup, `expiresAt` TTL index (10-minute expiry)

## 4. Security model

| Concern | Control |
|---|---|
| Password storage | bcrypt, cost 12, `select: false` on hash |
| Session | JWT (7d) in `httpOnly`, `sameSite=lax`, `secure` in production cookie; Bearer header also accepted for API clients |
| Transport | HTTPS assumed in production; helmet headers, HSTS |
| CSRF posture | SameSite=Lax cookie + JSON-only API + CORS allow-list |
| Brute force | `express-rate-limit` on auth/OTP write routes (dedicated OTP limiter + login limiter) and a global limiter |
| Email OTP | 6-digit CSPRNG codes, HMAC-SHA256 hashed at rest, 10-minute TTL, single-use, single active code per email + purpose, 5-attempt lockout, 60-second resend cooldown, rate-limited endpoints |
| Password reset | Emailed `reset_password` OTP, generic forgot-password response (no account enumeration), old password invalidated, remaining codes cleared, auto sign-in on successful reset |
| OTP privacy | Team Rylen branded HTML + text email, escaped user input, sender address never in email body/API/UI; production never returns codes and surfaces a safe `503` if SMTP is unavailable |
| Input | express-validator on every write; Mongoose schema constraints |
| Authorization | All resources queried with `{ _id, user: req.user._id }`; admin-only routes guarded by role |
| XSS | React auto-escaping; no `dangerouslySetInnerHTML`; server stores plain text |
| Uploads | MIME + size validation (2 MB), randomised filename, images only |
| Privacy | Consent recorded at signup; profile visibility + share-progress toggles enforced in public endpoints; data export & account deletion |
| Logging | Passwords/tokens never logged; request logs exclude bodies |

## 5. Frontend architecture

```
client/src/
├── api/          axios client + endpoint modules
├── components/   ui/ primitives · charts/ · domain components · layout/
├── context/      AuthContext · ThemeContext
├── hooks/        useDebounce · useMediaQuery
├── layouts/      AppLayout (sidebar + topbar + mobile nav) · AuthLayout
├── pages/        one file per route (lazy-loaded where heavy)
├── utils/        format · constants · pdf · csv
├── App.jsx       router + guards + toaster
└── main.jsx
```

### State strategy
- **Server state**: fetched with small typed-ish API modules; local component state + refetch after mutations (keeps dependencies light and predictable).
- **Auth state**: `AuthContext` (user, loading, login/register/logout/refresh).
- **Theme**: `ThemeContext` writes `dark` class + `localStorage`, synced from user preferences.
- No global store library — the app is route-scoped and small enough; this keeps the bundle lean.

### Design system
- CSS variables (`--canvas`, `--surface`, `--ink`, `--muted`, `--line`) toggled by `.dark`.
- Tailwind theme maps tokens to utilities (`bg-canvas`, `text-ink`, `border-line`).
- Component classes in `index.css` (`card`, `btn-primary`, `input`, `chip`, `nav-item`) built with `@apply` for consistency.
- Motion via Framer Motion with `prefers-reduced-motion` respected globally in CSS.
- Charts: Recharts with a shared palette + custom tooltip.

## 6. Performance & scalability notes

- Pagination on all list endpoints; projections and `.lean()` on read-heavy queries.
- Aggregation pipelines for analytics/dashboard instead of N+1 queries.
- Compound indexes cover the dominant access patterns (user + date).
- Stateless API + JWT → horizontal scaling behind a load balancer; Mongo connection pool defaults are sufficient; add Redis for rate limiting/sessions if scaling further.
- Client: route-level code splitting via `React.lazy` for heavy pages (analytics/community/settings), image lazy-loading.
- Compression + long-cache headers for hashed assets.

## 7. Testing strategy

- `jest` + `supertest` + `mongodb-memory-server` (no external DB needed).
- Coverage focus (47 tests / 6 suites): OTP registration/verification/lockout/cooldown/reset/email rendering and auth flows, authorization (user cannot read another user's data), workouts CRUD + filtering, nutrition totals, feedback/admin gates, health endpoint and AI Coach provider chain/RAG/live context/safety.
- Manual QA checklist in `docs/TESTING.md` covers UI, responsiveness, a11y, exports.

## 8. Deployment (documented, not required to run)

1. `npm run build` → `client/dist`.
2. Set env: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`, plus email/OTP variables (`BREVO_API_KEY` for Brevo HTTPS API, or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`; `MAIL_FROM_NAME`, `MAIL_FROM_EMAIL`, `OTP_TTL_MINUTES`, `OTP_MAX_ATTEMPTS`, `OTP_RESEND_COOLDOWN_SEC`).
3. Express serves static client + API. Put behind HTTPS (Render/Railway/VM + Nginx).
4. Enable Atlas automated backups + alerts; ship winston logs to a log drain.
