# PulseFit — Master Plan (Single Source of Truth)

> **Product:** PulseFit — a modern, full-stack fitness tracking platform.
> **Stack:** React (JavaScript, no TypeScript) · Express.js (MVC) · MongoDB (Atlas with local fallback) · Node.js
> **Status legend:** ✅ done · 🟡 in progress · ⬜ planned

This document is the single source of truth for scope, architecture decisions and delivery phases.
`docs/PROGRESS.md` tracks live status. `docs/API.md` is the API contract. `docs/ARCHITECTURE.md` explains the design.

---

## 1. Objective

Deliver a production-quality sample application that covers **every functional requirement** in `docs/req.txt`
while looking and feeling like a next-generation product (not a CRUD demo):

- Personalised fitness dashboard with real data visualisation
- Workout, nutrition and progress tracking with full CRUD
- Analytics, goals, reminders, notifications
- Community (followers, posts, replies) and search
- Reports & export (CSV + PDF)
- Preferences, privacy/consent, support centre
- Secure auth (JWT in httpOnly cookie), validation, rate limiting, logging, tests

## 2. Product identity

| Item | Decision |
|---|---|
| Name | **PulseFit** |
| Tagline | *Train smarter. Live stronger.* |
| Audience | Fitness enthusiasts who want one place for training, food and progress |
| Visual language | Dark-first "athletic tech": near-black canvas, lime→teal gradients, glass surfaces, oversized display type, motion |
| Fonts | `Sora` (display) + `Inter` (UI) |
| Accent | Lime `#C8F751` → Teal `#3DE1B0`; supporting violet / amber / rose |
| UX principles | Thumb-friendly, 1-click logging, keyboard accessible, reduced-motion aware, WCAG-minded contrast & focus rings |

## 3. Requirement traceability

Every item from `docs/req.txt` mapped to a feature and where it lives.

| # | Requirement | Implementation |
|---|---|---|
| F1 | Register with unique username/password + profile info (name, email, picture) | `POST /api/auth/register`, `Register.jsx`, avatar upload |
| F2 | Secure login | `POST /api/auth/login`, bcrypt + JWT httpOnly cookie, rate limit |
| F3 | Personal profile, view + update | `/settings` (own profile), `/u/:id` (public profile), `GET/PUT /api/users/me`, avatar upload |
| F4 | Workout CRUD with exercise name, sets, reps, weights, notes | `Workout` model, `/workouts`, drawer editor |
| F5 | Workout categories + tags | category enum, tag input, filters |
| F6 | Daily nutrition logging with meal types, items, qty, calories/macros | `NutritionEntry`, `/nutrition`, day view |
| F7 | Progress: weight, measurements, performance metrics | `Progress` model, `/progress` |
| F8 | Progress graphs | Recharts: weight, measurements, volume, frequency |
| F9 | Dashboard overview: recent workouts, nutrition, progress | `GET /api/dashboard`, `Dashboard.jsx` |
| F10 | Workout analytics: volume, frequency, exercise history | `GET /api/analytics/workouts` |
| F11 | Nutrition analytics: calories, macros, trends | `GET /api/analytics/nutrition` |
| F12 | Activity notifications (workout, goal, follower, reply) | `Notification` model + service, bell menu, `/notifications` |
| F13 | Search & filtering (workouts, nutrition, users) | `GET /api/search`, filter bars, global search |
| F14 | Mobile responsiveness | Tailwind breakpoints, bottom nav, drawers, responsive charts |
| F15 | Reports + export PDF/CSV | `GET /api/reports/export`, `Reports.jsx` (CSV server, PDF client) |
| F16 | Reminders/alerts for workouts, meals, goals | `Reminder` model, `/reminders`, dashboard surfacing |
| F17 | Preferences: notifications, units, theme | `/settings` → preferences, persisted on user |
| F18 | Support: contact, report issues, feedback | `Feedback` model, `/support` |
| N1 | 1–2s response | lean queries, indexes, pagination, aggregation, code-splitting |
| N2 | Scalability / concurrent users | stateless JWT, connection pooling, stateless API, indexed queries |
| N3 | Encryption / auth / authorization | bcrypt, httpOnly cookie, helmet, scoped queries, RBAC-ready |
| N4 | Privacy / consent | consent flag on register, privacy toggles, public profile gate, data export, account deletion |
| N5 | Reliability / backups | health endpoint, graceful shutdown, Atlas backups documented |
| N6 | Usability / accessibility | focus-visible rings, aria labels, semantic HTML, reduced motion, contrast |
| N7 | Cross-browser | evergreen browsers via Vite build targets |
| N8 | Logging & monitoring | winston request/error logs, morgan, `/api/health` |
| N9 | Testing | Jest + Supertest + mongodb-memory-server (auth, workouts, nutrition, security) |
| N10 | Documentation | this doc set + README + setup + API contract |

## 4. Feature scope (beyond the brief, to feel real-world)

- **Goals** with progress rings, deadlines and completion celebrations (drives goal notifications).
- **Community**: feed, posts, likes, replies, tags, follow/unfollow, public profiles (drives follower/reply notifications).
- **Streaks** computed from consecutive workout days.
- **Personal records** detected from workout history.
- **Quick-add** nutrition presets + water tracker.
- **Demo seed** with a rich, realistic dataset so the product looks alive on first run.
- **Command-style global search** in the top bar.
- **Data portability**: export all data as JSON, delete account.

## 5. Delivery phases

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Planning docs, repo scaffold, tooling | ✅ |
| 1 | Backend foundation: config, DB with Atlas→local fallback, logging, error handling, security middleware | ✅ |
| 2 | Data models (User, Workout, Nutrition, Progress, Goal, Notification, Reminder, Feedback, Post) | ✅ |
| 3 | Auth + users + avatar upload + preferences/privacy | ✅ |
| 4 | Fitness APIs (workouts, nutrition, progress, goals) | ✅ |
| 5 | Analytics, dashboard, search, notifications, reminders, reports | ✅ |
| 6 | Community + support + admin-ready roles | ✅ |
| 7 | Frontend foundation: Vite, Tailwind design system, router, auth, layout | ✅ |
| 8 | Product pages (dashboard, workouts, nutrition, progress, analytics, goals) | ✅ |
| 9 | Social pages (community, profile, notifications, reminders, reports, settings, support) | ✅ |
| 10 | Polish: motion, empty/loading/error states, responsive, a11y | ✅ |
| 11 | Tests, seed, docs, verification | ✅ |

## 6. Non-negotiable engineering rules

1. **MVC on the backend** — routes → validators/middleware → controllers → services → models. No business logic in routes.
2. **Every user-owned query is scoped by `req.user._id`.** Authorization is enforced server-side, never trusted from the client.
3. **Validate all input** with `express-validator`; never persist unvalidated data.
4. **Consistent API envelope**: `{ success, data, meta? }` / `{ success: false, message, errors? }`.
5. **No secrets in the repo** — `.env.example` only.
6. **Design tokens only** — no ad-hoc hex values scattered in components; use Tailwind theme + CSS variables.
7. **Accessible by default** — labels, focus rings, `aria-*`, keyboard-operable dialogs.
8. **Docs stay current** — update `PROGRESS.md` after each phase.

## 7. Definition of done

- [x] Every functional requirement demonstrably works end-to-end.
- [x] App boots with Atlas **or** local MongoDB (automatic fallback) with no code change.
- [x] `npm run seed` produces eight member personas and an admin account.
- [x] `npm test` passes.
- [x] `npm run build` succeeds for the client.
- [x] Responsive on 360px → 1920px; dark + light themes.
- [x] README gets a fresh developer from clone to running in < 5 minutes.

## 8. Demo accounts (created by seed)

All member accounts use `Demo@1234`.

```
demo@pulsefit.app     Alex Carter       member
maya@pulsefit.app     Maya Lin          member
jordan@pulsefit.app   Jordan Blake      member
sofia@pulsefit.app    Sofia Reyes       member
marcus@pulsefit.app   Marcus Johnson    member
priya@pulsefit.app    Priya Nair        member
elena@pulsefit.app    Elena Rossi       member
daniel@pulsefit.app   Daniel Kim        member
admin@pulsefit.app    Rylen (owner)     admin (password: Admin@1234)
```
