# PulseFit — Presentation Q&A Prep

> **How to use this file:** Don't memorise every word. Learn the **one-line answer** first, then the supporting detail. Most examiners stop after the first good answer. If they push, use the "Deeper" line.
>
> **Golden rule:** answer in three layers — **what it is → how it works → why we chose it.**

---

## 1. The 30-second pitch (memorise this)

> PulseFit is a full-stack fitness platform, a product by **Team Rylen**, that brings training, nutrition, body progress, goals, reminders, community and an **AI Coach** into one workspace. The front end is React 18 with Vite and Tailwind; the back end is an Express MVC REST API; data lives in MongoDB, with Atlas as the primary database and a local instance as an automatic fallback. Authentication uses a JWT stored in an httpOnly cookie, passwords are bcrypt-hashed, and sign-up plus password resets are protected by branded 6-digit email OTP codes (hashed at rest, time-limited, single-use, attempt-limited and resend-throttled). Writes are validated, and each user's data is isolated at the query level. The AI Coach answers short, personal replies from each member's live data plus curated evidence through **Groq → OpenRouter → a built-in rule engine**; chats are stateless. We also built an admin console for platform stats and support tickets. The app is tested with 47 Jest/Supertest integration tests and seeded with nine realistic accounts so every screen is alive during the demo.

---

## 2. Purpose, problem and scope

### Q1. What is PulseFit?
A full-stack fitness tracker and lifestyle workspace. It covers the complete loop: **log → understand → act → share → export**.

### Q2. Why did you build it?
Most fitness apps either look like a spreadsheet or stop at logging. We wanted one polished product that connects workouts, meals, water, body measurements, goals, reminders and community — and proves the full engineering stack behind it.

### Q3. Who is it for?
Everyday gym-goers, runners, home trainers and coaches who want one place to track training and nutrition without switching between five apps.

### Q4. What problem does it solve?
Fragmentation. Training lives in one app, calories in another, weight in a notes file, and motivation in a group chat. PulseFit puts the whole loop in one account with one source of truth.

### Q5. What makes it different?
- It is a **complete loop**, not just a logger.
- The UI is intentionally product-grade: dark-first, cinematic, responsive.
- It has real **analytics** and **reports**, not just CRUD.
- It includes an **AI Coach** grounded in the member's live logs, plus an **admin/support surface**, which most student projects skip.
- The backend is secured and tested, not a mock API.

### Q6. What are the main modules?
Authentication, dashboard, **AI Coach**, workouts, nutrition, water, progress, analytics, goals, community, notifications, reminders, reports, support, settings, and an admin console.

### Q7. What is in scope?
All functional requirements in `docs/req.txt`: accounts, workouts, nutrition, progress, goals, analytics, community, notifications, reminders, reports, support, admin and responsive UX.

### Q8. Is this a real product or a demo?
It is a production-quality reference application. The data is seeded for demonstration, but the architecture, security and flows are real. It is positioned as a product by **Team Rylen**.

### Q9. What are the non-functional requirements?
Security, validation, per-user isolation, responsive design, accessibility, performance, maintainability, and a repeatable test/seed workflow.

### Q10. What did the team do?
**Team Rylen** is a four-person team led by **Rylen** (founder & team lead); the other members' names are kept private and only the collective team brand is shown publicly.
- **Product & strategy** — roadmap, release decisions and the member experience.
- **Engineering & AI** — React client, Express MVC API, MongoDB models, security, analytics and AI context/RAG pipelines.
- **Design & experience** — design system, responsive UI, motion, accessibility and the AI Coach chat experience.
- **Quality & support** — test strategy, integration and AI test suites, smoke verification, deployment checklist, documentation and member support.

### Q10a. Who owns PulseFit?
**Team Rylen** owns PulseFit — a four-person team led by Rylen that designs, engineers, tests and supports it end to end. The seeded admin account (`admin@pulsefit.app`, display name **Team Rylen**, username `teamrylen`) is the team's shared product account. The "A product by Team Rylen" line appears on the landing page, footer, auth screens, app shell, user menu, metadata, docs and product dossier, and the landing page team card presents the collective team with WhatsApp contact **+92 317 0236726**.

### Q10b. Why brand it as a product rather than a student project?
Because it is built to product standards: one accountable team, one definition of done, a real support desk, WhatsApp contact, an admin console, an AI Coach, versioned docs and a reproducible seed. The branding makes the standard explicit — and **Team Rylen** reflects a four-person team led by Rylen owning product, engineering, quality and support end to end.

---

## 3. Tech stack

### Q11. What is the tech stack?
**Frontend:** React 18, Vite 6, React Router 6, Tailwind CSS 3.4, Framer Motion, Recharts, Axios, React Hook Form + Yup, jsPDF, lucide-react, date-fns, react-hot-toast.
**Backend:** Node.js, Express 4, Mongoose 8, MongoDB, JWT, bcryptjs, helmet, CORS, express-rate-limit, express-validator, multer, node-cron, winston, morgan.
**Testing:** Jest, Supertest, mongodb-memory-server.

### Q12. Why React?
Component-based UI, a huge ecosystem, and the ability to build a genuinely interactive SPA with routing, charts and forms. React 18 also gives us lazy loading and Suspense for route-level code splitting.

### Q13. Why Express?
It is minimal and explicit. We can show a clean MVC structure — routes, middleware, controllers, services, models — without framework magic. That makes the architecture easy to explain and extend.

### Q14. Why MongoDB?
The domain is document-shaped. A workout contains embedded exercises; a progress check-in contains measurements and performance metrics; a post contains replies and likes. MongoDB lets us store these naturally without join tables.

### Q15. Why not SQL?
SQL would work, but it would add joins and rigid schemas for nested data. MongoDB's flexible documents fit the fitness domain and let us iterate quickly. The trade-off is that we enforce relationships in application code rather than foreign keys.

### Q16. Why Tailwind?
Utility classes keep styling consistent and fast, while CSS variables let us implement dark/light themes cleanly. We pair it with a small design system of components (cards, buttons, inputs, modals).

### Q17. Why Vite?
Very fast dev server, instant HMR, and a simple production build with code splitting. It also gives us a dev proxy so the browser talks to one origin.

### Q18. What are the most important libraries?
React Router for routing, Axios for HTTP, React Hook Form + Yup for forms, Recharts for charts, Framer Motion for animation, jsPDF for client-side PDF export, and react-hot-toast for feedback.

### Q19. What versions are you using?
React 18.3, Vite 6.0, React Router 6.28, Tailwind 3.4, Express 4.21, Mongoose 8.9, Node 18+ (tested on Node 24). Exact versions are in the three `package.json` files.

### Q20. Why JavaScript and not TypeScript?
The requirement was React with JavaScript. We kept the code explicit and validated at runtime with Mongoose schemas and express-validator. TypeScript would be a natural next step for a larger team.

---

## 4. Architecture

### Q21. Explain the architecture.
It is a **monorepo** with two workspaces: `client` and `server`. The client is a React SPA. The server is an Express MVC REST API. They communicate over JSON. In development, Vite proxies `/api` and `/uploads` to Express. In production, Express serves the built React app and the API from the same origin.

### Q22. What does MVC mean here?
- **Model** — Mongoose schemas in `server/src/models`.
- **Controller** — request handlers in `server/src/controllers`.
- **View** — the JSON response contract consumed by React. React itself is the presentation layer.
- **Routes** map URLs to middleware and controllers.
- **Services** hold reusable business logic (analytics, notifications, tokens, reminders).

### Q23. What is the folder structure?
```
client/src/     api · components · context · hooks · layouts · pages · utils
server/src/     config · controllers · middleware · models · routes · services · utils · seed
server/tests/   Jest + Supertest suites
docs/           setup, API, architecture, testing, plan, guide, deck source
```

### Q24. Walk me through a request.
Example: `POST /api/workouts`.
1. Express receives the request.
2. `apiLimiter` and route-level middleware run.
3. `protect` verifies the JWT and loads the user.
4. express-validator checks the body; failures become a 400 with field errors.
5. The workout controller creates the document through Mongoose.
6. A notification is created for the user.
7. The response is returned as `{ success, data }`.
8. Any thrown error goes to the global error handler.

### Q25. How do frontend and backend communicate?
Through a REST API over JSON. Axios is configured with `baseURL: /api` and `withCredentials: true`, so the httpOnly auth cookie is sent automatically.

### Q26. Why REST?
It maps cleanly to resources (`/workouts`, `/nutrition`, `/goals`), uses standard HTTP verbs and status codes, and is easy to test with Supertest and to consume from React.

### Q27. What is the response format?
Success:
```json
{ "success": true, "data": { ... }, "meta": { "total": 42, "page": 1 } }
```
Error:
```json
{ "success": false, "message": "Please check the highlighted fields.", "errors": [{ "field": "email", "message": "..." }] }
```
One shape everywhere makes the client simpler.

### Q28. How is error handling done?
A global `errorHandler` middleware normalises Mongoose validation errors, cast errors, duplicate keys (`11000`), JWT errors, oversized payloads and multer errors into the same JSON shape. In development it can include a stack trace; in production it never leaks internals.

### Q29. How is input validated?
Two layers:
- **API layer:** express-validator on routes, with a `validate` middleware that returns field-level errors.
- **Database layer:** Mongoose schema types, enums, required fields, min/max and custom rules.

### Q30. How does pagination work?
A shared helper parses `?page` and `?limit`, clamps them to safe values, computes `skip`, and returns `meta` with total, page, limit, pages and `hasNext`.

### Q31. How many API endpoints are there?
Around **70** route handlers across 13 route files: auth, users, workouts, nutrition, progress, goals, insights/analytics, community, alerts, support, admin and health.

### Q32. Is it a monolith?
Yes — a modular monolith. That is the right choice for this scope: one deployable API, clear internal modules, no network overhead between services.

### Q33. Could it be microservices?
Yes, but it would add operational complexity for little benefit here. Natural split points would be auth, activity tracking, analytics and notifications.

### Q34. Where would you add caching?
Dashboard and analytics responses are read-heavy and user-scoped. A Redis cache keyed by user + range would help at scale. Static assets are already cached by Express in production.

---

## 5. Authentication and security (most likely questions)

### Q35. How does authentication work end to end?
1. The user registers or logs in with an email/username and password.
2. The server verifies the password with bcrypt.
3. The server signs a JWT containing the user id (`sub`), with issuer `pulsefit` and a 7-day expiry.
4. The JWT is set in an **httpOnly cookie** and also returned in the JSON body for API clients.
5. On every protected request, the `protect` middleware reads the cookie (or `Authorization: Bearer`), verifies the token, loads the user and attaches `req.user`.
6. The client boots by calling `/api/auth/me`; if the cookie is valid, the user is restored.

### Q36. Why JWT?
It is stateless: the server does not need a session store for every user. It also works cleanly for API clients via a Bearer header.

### Q37. Where is the token stored?
In the browser it is stored in an **httpOnly cookie** named `token`. The frontend never reads or writes it.

### Q38. Why an httpOnly cookie instead of localStorage?
JavaScript cannot read an httpOnly cookie, so an XSS bug cannot directly steal the token. localStorage is readable by any script on the page.

### Q39. How does the frontend know the user is logged in?
`AuthContext` calls `GET /api/auth/me` on mount. A 200 sets the user; a 401 clears it. Login and register also set the user from the response.

### Q40. What happens on page refresh?
The cookie is still sent, `/auth/me` succeeds, and the user is restored. This is why the session survives a refresh.

### Q41. What happens when the token expires?
`jwt.verify` throws `TokenExpiredError`, the API returns 401, Axios emits a `pulsefit:unauthorized` event, and the UI clears the user and sends them to login.

### Q42. How does logout work?
`POST /api/auth/logout` clears the cookie with the same attributes. The client clears local auth state. Because JWT is stateless, a copied token would remain valid until expiry — a denylist or refresh-token rotation would fix that in production.

### Q43. How are passwords stored?
They are hashed with **bcryptjs** using a cost factor of **12** in a Mongoose `pre('save')` hook. Plain passwords are never stored or logged.

### Q44. Is the password ever returned by the API?
No. The schema marks it `select: false`, and `toPublicJSON` / the `toJSON` transform remove it.

### Q45. What happens during registration?
The email and username are normalised to lowercase, checked for duplicates, the password is hashed, consent is recorded, a welcome notification is created, and the user is signed in immediately.

### Q46. What happens during login?
The identifier can be an email or username. The server looks up the user with the password selected, compares it with bcrypt, updates `lastLoginAt`, signs a token and sets the cookie.

### Q47. Why is the login error generic?
"Incorrect email/username or password" avoids revealing whether an account exists, which reduces account enumeration.

### Q48. How are protected routes enforced?
The `protect` middleware is applied to protected routers. It requires a valid token and an existing user. Public routes use `optionalAuth` instead.

### Q49. How does role-based access work?
`user.role` is either `user` or `admin`. `restrictTo('admin')` guards admin endpoints. The client also has an `AdminRoute` component, and the admin nav is only shown to admins. **The server check is the real security boundary.**

### Q50. Can one user read another user's data?
No. Queries for workouts, nutrition, progress, goals, reminders and notifications are always filtered by `user: req.user._id`. Public profile data is limited by privacy flags.

### Q51. What rate limiting do you have?
- General API: **600 requests / 15 minutes**.
- Auth endpoints: **25 attempts / 15 minutes**.
- Writes: **120 / minute**.
Rate limiting is skipped in tests so the suite stays deterministic.

### Q52. What does Helmet do?
It sets security headers and a Content Security Policy: no framing, no object embedding, restricted scripts, and an allow-list for fonts and images. `x-powered-by` is also disabled.

### Q53. How is CORS configured?
Only an explicit allow-list of origins is accepted, with `credentials: true` so cookies work. Development allows the local Vite origins. Production uses `CLIENT_URL` and `CORS_ORIGINS`.

### Q54. How do you handle CSRF?
The auth cookie is `SameSite=Lax`, which blocks it from being sent on most cross-site state-changing requests. State-changing endpoints also expect JSON and are CORS-restricted. For a higher-security deployment we would add a double-submit CSRF token.

### Q55. How do you handle XSS?
React escapes rendered text by default, the token is httpOnly, Helmet sets a CSP, and user content is length-limited. We avoid `dangerouslySetInnerHTML`.

### Q56. How do you handle injection?
Mongoose parameterises queries. User-supplied search text is escaped before being used in a regex, and request bodies are validated and type-checked.

### Q57. How are uploads secured?
Multer limits files to **2 MB** and allows only JPG, PNG, WEBP and GIF. Files are stored in `server/uploads` and served statically. For production we would use object storage and virus scanning.

### Q58. How are secrets managed?
They live in `server/.env`, which is git-ignored. `JWT_SECRET` is mandatory in production; the app refuses to start without it.

### Q59. What changes in production for cookies?
`secure: true`, so the cookie is only sent over HTTPS. `trust proxy` is enabled so Express sees the real protocol behind a proxy.

### Q60. What is inside the JWT?
Only the user id (`sub`), issuer and timestamps. No password, email or role — sensitive data is loaded from the database on each request.

### Q61. Can the JWT be stolen?
A token can be stolen if the device is compromised or TLS is broken. httpOnly removes the most common XSS path. Short expiry, HTTPS and refresh-token rotation reduce the risk further.

### Q62. Why not server sessions?
Sessions require a shared store at scale. JWT keeps the API stateless, which suits the SPA and future mobile clients. The trade-off is that immediate revocation needs extra work.

### Q63. Why support both cookie and Bearer?
The browser uses the cookie automatically. The Bearer header makes the API usable from Postman, smoke scripts and future native apps.

### Q64. Is there a password reset?
Not in the current scope. The honest answer: it would need a time-limited reset token, an email provider and a reset form. It is listed as a future improvement.

### Q65. Is there email verification or 2FA?
No. Both are production hardening items. The current scope focuses on the core product and secure session handling.

### Q66. What would you add to security next?
Refresh-token rotation, a token denylist for logout, CSRF double-submit tokens, email verification, password reset, 2FA, and audit logs for admin actions.

---

## 6. Database and data model

### Q67. Which database and why?
MongoDB with Mongoose. Documents match the domain: nested exercises, measurements, replies and likes.

### Q68. How many collections?
Eleven: `users`, `workouts`, `nutritionentries`, `waterlogs`, `progresses`, `goals`, `notifications`, `reminders`, `feedbacks`, `posts`, and `otps` (short-lived HMAC-hashed email verification and password-reset codes with a TTL index).

### Q69. What are the relationships?
- Every user-owned document references `User` via `user`.
- Posts reference an author and store likes/replies.
- Feedback references an optional user and stores replies.
- Followers/following are arrays of user references on `User`.

### Q70. When do you embed versus reference?
Embed when the child is always read with the parent and is bounded: exercises inside a workout, replies inside a post, measurements inside a progress record. Reference when the entity is shared or grows independently: users, likes, followers.

### Q71. What indexes do you use?
- Unique indexes on `email` and `username`.
- `user + performedAt` and `user + category` on workouts.
- `user + date` on nutrition and progress.
- `user + status + deadline` on goals.
- Text indexes for search on workouts, posts and users.
- `createdAt` on posts and feedback.

### Q72. Why are indexes important?
They turn full collection scans into targeted lookups. The dashboard and analytics queries filter by user and date, so compound indexes directly affect perceived speed.

### Q73. Where do you use aggregation?
Admin stats (counts grouped by ticket status), streak calculation (group workouts by day), and analytics rollups. Simple sums are done in JavaScript after a scoped query.

### Q74. How does Atlas fallback work?
The connection function tries `MONGODB_URI` (Atlas) first with a 6-second selection timeout. If it fails, it disconnects and tries `MONGODB_LOCAL_URI`, which defaults to `mongodb://127.0.0.1:27017/pulsefit`. This makes the demo resilient.

### Q75. What happens if MongoDB is down?
Startup fails with a clear error after both candidates fail. The health endpoint reports database state so a deploy platform can detect it.

### Q76. How is data isolation guaranteed?
Every user-scoped query includes the authenticated user id. There is no endpoint that accepts an arbitrary user id for private data. Tests explicitly verify cross-user isolation.

### Q77. Do you use timestamps?
Yes. Mongoose `timestamps: true` adds `createdAt` and `updatedAt` to the main models.

### Q78. What are Mongoose virtuals used for?
Computed values that are not stored: workout `volume`, goal `progressPct`, post `likeCount`, user follower counts and default avatar.

### Q79. Do you use transactions?
Not currently. The operations are independent per user. A multi-document flow such as account deletion uses `Promise.all`; for strict atomicity we would use a MongoDB session/transaction.

### Q80. How many layers of validation?
Three: client-side forms (Yup), API validation (express-validator), and schema validation (Mongoose). Defence in depth.

### Q81. What does the seed script do?
It **wipes every application collection**, then inserts nine accounts, 30 days of activity, a consistent social graph, community content, notifications and support tickets. It is deterministic and safe to re-run.

### Q82. Why nine accounts?
Eight member personas with different goals and training styles plus one admin. It makes the community, leaderboards and admin console look real instead of showing one lonely test user.

### Q83. What data does the seed create?
135 workouts, 654 nutrition entries, 97 water logs, 77 progress check-ins, 27 goals, 21 reminders, 17 notifications, 10 posts and 6 support tickets.

### Q84. Does the seed delete real data?
Yes — it is a **full reset** of application collections. That is documented; it should never be run against a database with real user data.

### Q85. How do you handle schema changes?
Mongoose schemas are the source of truth. For production we would add versioned migrations (for example `migrate-mongo`) and backups before deploying.

### Q86. How do you back up data?
Atlas provides snapshots and point-in-time recovery. For local development the seed is the reset mechanism. A production runbook would include scheduled backups.

---

## 7. Backend implementation

### Q87. Where does business logic live?
Simple CRUD lives in controllers. Reusable or heavy logic lives in services: analytics, notifications, tokens and the reminder scheduler. This keeps controllers readable.

### Q88. What is the middleware order?
Helmet → CORS → compression → body parsers → cookie parser → logging → static uploads → health → rate limiter → routes → 404 → error handler.

### Q89. What is `asyncHandler`?
A small wrapper that catches rejected promises and forwards them to Express's error middleware, so controllers can use `async/await` without try/catch everywhere.

### Q90. What is `AppError`?
A custom error class carrying an HTTP status code and optional field errors. Controllers throw it; the global handler formats it.

### Q91. How do you choose status codes?
200 for reads/updates, 201 for creation, 400 for validation, 401 for missing/invalid auth, 403 for insufficient role, 404 for missing resources, 409 for duplicates, 413 for oversized payloads, 429 for rate limits, 500 for unexpected failures.

### Q92. How is logging done?
Winston writes structured logs; morgan logs HTTP requests in dev/combined format. Health checks are skipped to avoid noise. Five-hundred errors include the stack in development.

### Q93. What does compression do?
Gzips JSON and static responses, reducing bandwidth for the dashboard and analytics payloads.

### Q94. How does the server serve the SPA in production?
If `client/dist` exists, Express serves it statically and sends `index.html` for any non-API route. That gives client-side routing without a separate web server.

### Q95. How does graceful shutdown work?
On `SIGINT`/`SIGTERM`, the server stops accepting connections, disconnects from MongoDB and exits. A 10-second timer prevents hanging.

### Q96. How does the reminder scheduler work?
`node-cron` runs every minute (UTC). It loads enabled reminders, matches the weekday and `HH:mm` time, and creates an in-app notification for the owner. Failures are caught so the loop never crashes.

### Q97. Is the scheduler reliable at scale?
Not yet. If the API runs in multiple instances, every instance would fire the same reminder. A production design would use a single worker, a distributed lock or a job queue.

### Q98. How are notifications created?
A `notify()` service creates a notification and respects the user's preferences by type (goals, social, workouts). Notification failures are swallowed so they never break the primary action.

### Q99. How are CSV reports generated?
The report controller queries the user's workouts, nutrition or progress for a date range, maps rows to labelled columns, converts them with a CSV helper, and streams a download with the correct headers.

### Q100. How is the PDF report generated?
Client-side with jsPDF and jspdf-autotable. The browser builds a branded report from the same summary data, so no server-side PDF dependency is needed.

### Q101. How does search work?
`GET /api/search?q=...` searches the user's workouts, nutrition and public users. It requires at least two characters, escapes regex metacharacters, scopes results to the user, and caps each group at six results.

### Q102. How does the admin stats endpoint work?
`GET /api/admin/stats` runs counts in parallel, aggregates feedback by status, and returns recent users and recent tickets. It is guarded by `protect` + `restrictTo('admin')`.

### Q103. How does the support ticket lifecycle work?
A member creates a ticket (open). An admin can reply, which moves it to in-progress, or set it to resolved. The member is notified on reply. Admins can search and filter by status and category.

### Q104. How do you prevent duplicate submissions?
Buttons disable while requests are in flight, and unique indexes protect email/username. There is no generic idempotency key yet; that would be a production improvement for payments-style actions.

### Q105. How is account deletion handled?
The user confirms with their password. The server deletes their owned documents, removes them from other users' follower/following arrays, deletes their avatar file, deletes the user, and clears the cookie.

---

## 8. Frontend implementation

### Q106. How is the React app structured?
Feature pages in `pages`, reusable UI in `components`, route shells in `layouts`, auth/theme in `context`, HTTP in `api`, small reusable hooks in `hooks`, and formatting helpers in `utils`.

### Q107. How do you manage state?
React Context for global auth and theme, plus local component state for page data. We deliberately avoided Redux because the global state is small and server data is fetched per page.

### Q108. What does AuthContext do?
It bootstraps the session with `/auth/me`, exposes `login`, `register`, `logout`, `refresh` and `updateUser`, and listens for the global 401 event.

### Q109. What does ThemeContext do?
It stores `dark`, `light` or `system`, toggles the `dark` class on `<html>`, updates the theme-color meta tag, persists to localStorage, and remembers the user's saved preference from their profile.

### Q110. How is routing protected?
`ProtectedRoute` redirects unauthenticated users to `/login` and preserves the intended path. `AdminRoute` additionally checks `user.role === 'admin'`. `GuestRoute` keeps logged-in users out of login/register.

### Q111. How do you handle code splitting?
Every authenticated page is loaded with `React.lazy`, with a shared `Splash` fallback. Vite also splits vendor chunks for React, charts and motion.

### Q112. How are forms handled?
React Hook Form manages form state and submission; Yup schemas validate fields. Server-side field errors are mapped back onto the form.

### Q113. How does the Axios layer work?
One instance with `withCredentials`, a 25-second timeout and a response interceptor. A 401 on a non-auth call emits `pulsefit:unauthorized`, which clears the session globally.

### Q114. How are loading and error states handled?
Skeletons for loading, explicit empty states with a call to action, error panels with retry, and toast notifications for actions. No blank screens.

### Q115. How are destructive actions protected?
A reusable `ConfirmDialog` asks for confirmation. Account deletion also requires the current password.

### Q116. Which chart library and why?
Recharts. It is composable with React, responsive, and covers line, area, bar and pie charts without a heavy canvas abstraction.

### Q117. How is animation implemented?
Framer Motion for page transitions, card reveals and micro-interactions. Reduced-motion preferences are respected.

### Q118. How is the app responsive?
Mobile-first Tailwind breakpoints, a collapsible sidebar, a mobile bottom navigation bar, flexible grids, and touch-friendly controls. Layouts were checked from 360 px to 1920 px.

### Q119. How does dark/light mode work?
CSS variables define the palette; the `dark` class switches the variable set. Tailwind consumes those variables, so every component themes consistently.

### Q120. What about accessibility?
Semantic landmarks, labelled inputs, focus-visible rings, keyboard-closable modals, aria labels on icon buttons, and sufficient contrast in both themes.

### Q121. Why not Next.js?
PulseFit is a logged-in SPA; SEO is only relevant for the landing page. Vite + React Router is simpler, and Express already serves the API. Next.js would add SSR complexity without a clear benefit here.

### Q122. How does export work on the client?
CSV is generated by the server for reliability. The PDF is generated in the browser with jsPDF, using the report summary and tables, then downloaded.

### Q123. How is search debounced?
A `useDebounce` hook delays the query so the API is not hit on every keystroke.

### Q124. How do notifications update?
The notification menu fetches on mount and polls every 60 seconds; actions also refresh the unread count. There is no WebSocket channel yet.

### Q125. What performance optimisations are in place?
Route-level lazy loading, manual vendor chunks, indexed queries, pagination, debounced search, image `object-fit`, gzip compression and cached static assets.

---

## 9. Feature deep dives

### Q126. How is workout volume calculated?
`volume = Σ(sets × reps × weight)` across all exercises. It is a virtual on the workout and is reused in analytics and reports.

### Q127. What workout categories exist?
Exactly six: `strength`, `cardio`, `hiit`, `mobility`, `sports`, `other`.

### Q128. How are calorie targets calculated?
Mifflin-St Jeor BMR:
`10 × weightKg + 6.25 × heightCm − 5 × age + genderOffset`
Then multiply by an activity factor (1.2–1.9) and apply a goal adjustment (−400 to +300). Clamp to 1400–4200 kcal. Protein is 1.7 g/kg (2 g/kg for muscle gain), fat is 27% of calories, carbs fill the remainder. Water is 35 ml/kg.

### Q129. How is water tracked?
One `WaterLog` per user per day, with add/update semantics. The dashboard shows today's total against the calculated target.

### Q130. What are food presets?
A built-in list of common foods with serving sizes and macros. Instead of typing every value, the user picks a preset and it fills the meal form; they can still adjust quantity and values before saving.

### Q131. What does progress track?
Weight, body-fat percentage, resting heart rate, seven measurements (chest, waist, hips, arms, thighs, shoulders, neck), custom performance metrics and mood notes.

### Q132. How does analytics work?
The server resolves a date range, zero-fills every day, groups workouts/meals/check-ins, and computes totals, averages, category mix, top exercises, personal records, macro split, meal distribution and trends. The client renders it with Recharts.

### Q133. How is the workout streak calculated?
Fetch distinct workout days for the last 180 days. Start from today (or yesterday if today has no workout), then walk backwards while consecutive days exist. It caps at 366.

### Q134. How is goal progress calculated?
`progress = (current − start) / (target − start) × 100`, clamped to 0–100. The model also supports decreasing goals (for example weight loss) through an `isReached` virtual.

### Q135. What happens when a goal is reached?
The controller flips it to `completed` and creates a celebration notification. Users can also complete or archive goals manually.

### Q136. How does the community feed work?
Posts have a title, body, tags, likes and replies. The feed supports search, tag filters, sorting and pagination. Authors can delete their own posts.

### Q137. How do likes and replies work?
Likes are an array of user ids with a toggle endpoint. Replies are embedded documents with author, body and timestamp. Both update counts via virtuals.

### Q138. How does following work?
Follow/unfollow updates both sides atomically with `$addToSet` / `$pull`, prevents self-follow, and notifies the target. Public profiles show follower/following counts and posts.

### Q139. How does privacy work?
Users can make their profile private and opt in/out of sharing body progress. Search and public profile endpoints respect `privacy.profilePublic`; private data is owner-only.

### Q140. How do notifications work?
Types include system, goal, follower, reply, like, workout and reminder. Each has a title, message, optional deep link and read flag. The UI supports mark-one, mark-all and delete.

### Q141. How do reminders differ from notifications?
A reminder is a recurring rule (type, time, weekdays, enabled). The scheduler turns a matching rule into a notification at the right minute. Reminders are the schedule; notifications are the delivered events.

### Q142. What can users export?
- CSV: workouts, nutrition or progress for a date range.
- PDF: a branded report summary.
- JSON: a full personal data export from Settings.

### Q143. How does support work?
A form creates a feedback/ticket record. Members see their ticket history and replies. Admins see the moderation inbox, can search/filter, reply, and change status. Replies notify the member.

### Q144. What does the admin console show?
Platform totals (users, workouts, meals, posts, feedback), new members in the last 7 days, ticket counts by status, recent members and recent tickets. A separate inbox handles moderation.

### Q145. What is the dashboard composed of?
Today's calories in/out, macros, water, workouts, streak, weekly activity, calorie trend, 30-day weight change, active goals, recent workouts/meals, notifications and today's reminders.

### Q146. How do you keep the dashboard fast?
One aggregation-style service call returns the whole dashboard, using parallel queries and scoped indexes, instead of ten separate client requests.

### Q147. How does search avoid leaking private data?
Workout and nutrition search is scoped to `req.user._id`. User search only returns profiles with `privacy.profilePublic: true` and excludes the current user.

---

## 10. Admin and roles

### Q148. How do you become an admin?
The role is stored on the user (`role: 'admin'`). The seed creates `admin@pulsefit.app` for **Team Rylen** — the team's shared admin/product account (display name "Team Rylen", username `teamrylen`). After signing in with it, the Admin button appears in the top bar, an Admin section appears in the sidebar and `/admin` opens the platform console. There is no public "make me admin" endpoint — that would be a security hole.

### Q149. How is the admin UI protected?
`/admin` and `/admin/feedback` are wrapped in `AdminRoute`, and the admin nav is conditionally rendered. The API independently enforces `restrictTo('admin')`.

### Q150. Why both client and server checks?
The client check is UX; the server check is security. Anyone can call the API directly, so the server must never trust the UI.

### Q151. What can an admin do?
View platform stats, browse recent members, read and search support tickets, filter by status/category, reply to members, and move tickets through open → in-progress → resolved.

### Q152. Can an admin edit user data?
Not in the current scope. The admin surface is observability and support, deliberately read-mostly to reduce risk.

### Q153. How would you audit admin actions?
Add an `AuditLog` collection recording actor, action, target, timestamp and IP, and write to it from every admin mutation.

---

## 11. Testing and quality

### Q154. How is the project tested?
Jest + Supertest integration tests against a real Express app, with `mongodb-memory-server` providing an isolated MongoDB per test run.

### Q155. Why integration tests instead of only unit tests?
They exercise the real route → middleware → controller → database path, which catches auth, validation and serialization bugs that isolated unit tests miss.

### Q156. Why mongodb-memory-server?
It gives a real MongoDB engine in memory, so tests are fast, isolated and do not touch the development or seeded database.

### Q157. What do the 47 tests cover?
- **Auth (13):** two-step registration with OTP, hashed code at rest, unverified login gate, email verification + session cookie, wrong-code rejection, lockout after five attempts, resend cooldown + code rotation, single-use replay protection, forgot/reset password flow without account enumeration, branded OTP email rendering/escaping, duplicate email/username, invalid registration payloads, login by email/username, generic wrong-credential errors, protected routes, password change.
- **Workouts (8):** auth on every route, create + volume, completion notification, invalid payloads, pagination/filter/search, get/update/favorite/delete, metadata, user isolation.
- **Nutrition (9):** auth, empty day + targets, create/aggregate by meal, validation, update/delete, water, date range, isolation, presets.
- **Feedback (5):** create/list, non-admin blocked, admin search/filter/counts, reply/resolve + notification, invalid input.
- **Health (2):** service/database status, JSON 404.
- **AI Coach (10):** auth required on status/chat, personalized status + live snapshot without key leaks, live context builder aggregates real volume/goals, BM25 RAG ranks the right guide and ignores gibberish, input validation (message length, history shape/size), Groq-first request body with sanitized history, Groq → OpenRouter fallback, all-providers-fail → personalised rule-engine reply, last-8 history bound with system-role stripping, rule-engine safety (chest pain, knee injury) and product answers. Provider HTTP calls are mocked with `global.fetch`, so the suite needs no keys or network.

### Q158. What about frontend tests?
Not yet. The priority was API correctness and integration. The next step is Playwright for end-to-end flows (login → log workout → see dashboard) and React Testing Library for critical components.

### Q159. What is the smoke script?
`server/scripts/smoke.js` runs **28 checks** against a live API: health, login, every major read endpoint, admin vs member access, create/update/delete, and CSV export. It is a fast post-deploy sanity check.

### Q160. How do you verify a release?
Run `npm test` (47 tests across 6 suites), `npm run build` (production client), and `node server/scripts/smoke.js` against the running API. Then do a manual pass through the demo script, including a real AI Coach question and a forced fallback check.

### Q161. Is there CI?
Not yet. The project is CI-ready: a GitHub Actions workflow would run install, test and build on every push. That is a documented next step.

### Q162. How do tests avoid rate limits?
The rate limiters skip when `NODE_ENV === 'test'`, keeping the suite deterministic.

### Q163. What was the most valuable test?
The cross-user isolation tests. They prove that one account cannot read or mutate another account's workouts or nutrition — the core privacy guarantee.

---

## 12. Seed data and demo

### Q164. Why seed data?
An empty fitness app is impossible to demo. The seed gives every screen realistic history: charts, streaks, goals, community posts and support tickets.

### Q165. How do you log in for the demo?
Member (Rylen, team owner): `demo@pulsefit.app` / `Demo@1234`.
Admin (Team Rylen shared account — display name "Team Rylen"): `admin@pulsefit.app` / `Admin@1234`.
Seven more member accounts (`maya@`, `jordan@`, `sofia@`, `marcus@`, `priya@`, `elena@`, `daniel@pulsefit.app`) all use `Demo@1234`.

### Q166. Is the seed random?
It is deterministic — the same data every run. That makes screenshots, tests and the demo reproducible.

### Q167. Does seeding affect tests?
No. Tests use an in-memory database, so the dev seed is untouched.

### Q168. What if the demo database is empty?
Run `npm run seed` from the project root, then refresh. The script prints the account list and record counts.

### Q169. How is the community social graph consistent?
Followers and following are updated on both users, posts have real authors, likes come from existing users, and replies reference real accounts.

### Q170. How does the demo prove the admin feature?
Log in as the admin, open `/admin` for platform stats, then `/admin/feedback` to search, reply to and resolve a ticket. The member account sees the reply notification.

---

## 13. Deployment and environment

### Q171. How would you deploy this?
The go-live topology is **MongoDB Atlas** (database) + **Railway** (Express API + AI Coach) + **Vercel** (React/Vite SPA). The repo already ships `server/railway.json`, `client/vercel.json` and `client/.env.example`, plus `docs/DEPLOYMENT.md` with the full runbook. In practice: deploy the API with `NODE_ENV=production`, set `MONGODB_URI` to Atlas and a strong `JWT_SECRET`; deploy the client with `VITE_API_URL` blank and a Vercel rewrite `/api/:path* → https://<railway-domain>/api/:path*` so the browser stays same-origin and auth cookies remain `SameSite=Lax`. Express can also serve `client/dist` directly for a single-service deployment. The live deployment itself is pending account access.

### Q172. What environment variables are required?
Server: `NODE_ENV`, `PORT`, `MONGODB_URI` (Atlas), `MONGODB_LOCAL_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `CORS_ORIGINS`, `COOKIE_SAMESITE`, `COOKIE_SECURE`; AI: `GROK_API_KEY`, `GROK_MODEL`, `GROK_TIMEOUT_MS`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`. Client: `VITE_API_URL` (blank locally and for the recommended Vercel rewrite).

### Q173. What happens if Atlas is unreachable?
The API falls back to the local MongoDB URI. In production you would usually prefer to fail fast and alert instead of silently using a local database.

### Q174. How are uploads handled in production?
Currently local disk under `server/uploads`. On a multi-instance deploy that needs shared object storage (S3, Cloudinary or similar) and a CDN.

### Q175. How do you scale the API?
It is stateless, so you can run multiple instances behind a load balancer. The remaining work is shared rate-limit storage (Redis), a single reminder worker, and object storage for uploads.

### Q176. How do you monitor it?
Winston logs, morgan request logs and `/api/health`. For production: structured log aggregation, uptime checks, error tracking (Sentry) and database metrics.

### Q177. How would you handle backups?
Atlas continuous backups plus a documented restore drill. For uploaded files, versioned object storage.

### Q178. What is the cost profile?
For a demo: free Atlas tier, a small Node host, and free local development. Real usage would scale with database size, bandwidth and file storage.

### Q179. What would you change for a real launch?
Email verification, password reset, refresh tokens, CSRF tokens, object storage, a job queue for reminders, CI/CD, E2E tests, observability, and stricter admin auditing.

---

## 14. Challenges, trade-offs and honest limitations

### Q180. What was the hardest part?
Keeping authentication consistent across a separate SPA and API: cookie attributes, CORS credentials, session restore on refresh, and clean 401 handling. The final flow is cookie-based JWT + `/auth/me` bootstrap + a global unauthorized event.

### Q181. What was the hardest feature?
Analytics. Every metric needs a clear definition, correct date boundaries, zero-filled days and consistent volume/macro formulas across the dashboard, analytics and reports.

### Q182. What trade-off did you make with JWT?
Statelessness versus immediate revocation. We chose stateless JWT for simplicity; a production system would add refresh-token rotation and a denylist.

### Q183. What trade-off did you make with MongoDB?
Flexible documents versus relational integrity. We enforce ownership and references in application code and cover the critical paths with isolation tests.

### Q184. What is not implemented?
Password reset, email verification, 2FA, WebSockets, push/email delivery, S3 uploads, formal migrations, CI and E2E tests. Each is documented as a next step rather than hidden.

### Q185. Are there any known limitations?
The reminder scheduler is single-instance and UTC-based; uploads are local; rate limits are in-memory; the PDF is generated client-side. All are acceptable for the current scope and have clear upgrade paths.

### Q186. If you had two more weeks, what would you build?
Refresh-token auth, password reset, Playwright E2E, a Redis-backed reminder worker, object storage, and a richer admin audit trail.

### Q187. What did you learn?
How to design an API contract, secure a SPA session, model nested data, write meaningful integration tests, and keep a consistent design system across many screens.

### Q188. What are you proudest of?
The product feels like one coherent app rather than a collection of CRUD pages — and the same care went into the admin and support surfaces.

### Q189. Did you use AI tools?
Be honest and specific: AI was used as a development assistant for scaffolding, review and documentation; the architecture, decisions and verification were owned by the team. If your team did not use AI, say no.

### Q190. How long did it take?
Answer with your real timeline and split it into phases: planning, backend, frontend, integration, testing, polish and documentation.

### Q191. How did the team collaborate?
Work was split by layer and feature, with a shared API contract and design system. Integration points were agreed early: response envelope, auth cookie, endpoint names and data shapes.

### Q192. How did you keep the UI consistent?
A small component library (buttons, cards, inputs, modals, skeletons), shared CSS variables, shared spacing/typography rules and a single icon set.

---

## 15. Viva traps and rapid-fire definitions

| Question | Answer |
|---|---|
| Authentication vs authorization | Authentication proves **who you are**; authorization decides **what you may do**. |
| 401 vs 403 | 401 = not authenticated; 403 = authenticated but not allowed. |
| Hashing vs encryption | Hashing is one-way (passwords); encryption is reversible with a key. |
| Why bcrypt? | Slow by design, salted per password, resists brute-force and rainbow tables. |
| JWT vs session | JWT is stateless and client-held; sessions store state server-side. |
| httpOnly vs localStorage | httpOnly is unreadable by JavaScript, safer against XSS token theft. |
| CORS vs CSRF | CORS controls which origins can read responses; CSRF abuses automatically sent credentials. |
| PUT vs PATCH | PUT replaces a resource; PATCH updates selected fields. |
| 200 vs 201 vs 204 | 200 success, 201 created, 204 success with no body. |
| Idempotent | Repeating the request has the same effect (GET, PUT, DELETE). |
| Embedding vs referencing | Embed bounded child data; reference shared or unbounded entities. |
| Index | A data structure that speeds up queries at the cost of write/storage overhead. |
| Populate vs aggregate | `populate` resolves references; `aggregate` runs a server-side pipeline for grouping/transforms. |
| Virtual | A computed Mongoose property that is not stored in the database. |
| Middleware | A function that runs in the request pipeline before the controller. |
| SPA | Single Page Application: one HTML shell, client-side routing. |
| CSR vs SSR | CSR renders in the browser; SSR renders on the server for faster first paint/SEO. |
| Stateless API | The server does not keep per-client session state between requests. |
| Rate limiting | Caps requests per window to reduce abuse and brute force. |
| Data isolation | Every query is scoped to the authenticated owner. |
| Optimistic UI | Update the UI before the server confirms; roll back on failure. |

### Q193. Why is CORS not a security feature by itself?
CORS is a browser policy for reading cross-origin responses. It does not stop server-to-server requests or curl. Real security comes from authentication, authorization, validation and rate limiting.

### Q194. Why is the token also returned in the response body?
For non-browser clients (Postman, smoke tests, future mobile apps) that use `Authorization: Bearer`. The React app ignores it and relies on the cookie.

### Q195. Why does the app still work after a refresh?
The httpOnly cookie persists and `/auth/me` restores the user. No token is kept in JavaScript memory or localStorage.

### Q196. How do you stop a normal user from calling admin APIs?
`restrictTo('admin')` checks the role loaded from the database on every admin request. The UI guard is only a convenience.

### Q197. What stops a user from changing another user's workout id in the URL?
Every update/delete query includes `user: req.user._id`, so a mismatched id returns 404 rather than modifying someone else's record.

### Q198. Why does the API return 404 for someone else's record instead of 403?
It avoids confirming that the record exists, which is a small information-leak prevention.

### Q199. What happens if two users have the same email?
The unique index and the registration pre-check both reject it with 409.

### Q200. What happens if the client sends an invalid ObjectId?
Mongoose throws a `CastError`, which the global handler converts to a clean 400 "Invalid identifier provided."

---

## 16. Numbers to memorise

| Metric | Value |
|---|---|
| Test suites / tests | **6 / 47** |
| Live API smoke checks | **28** |
| API route handlers | **76** across 14 route files |
| AI knowledge guides (RAG) | **30** curated documents |
| MongoDB collections | **11** (10 domain + `otps`) |
| Seeded accounts | **9** (8 members + 1 admin) |
| Seeded workouts | **135** |
| Seeded nutrition entries | **654** |
| Seeded water logs | **97** |
| Seeded progress check-ins | **77** |
| Seeded goals | **27** |
| Seeded reminders | **21** |
| Seeded notifications | **17** |
| Seeded community posts | **10** |
| Seeded support tickets | **6** |
| JWT expiry | **7 days** |
| bcrypt cost | **12** |
| Auth rate limit | **25 / 15 min** |
| API rate limit | **600 / 15 min** |
| Upload limit | **2 MB** |
| Production build | **~3000+ modules** |
| AI provider chain | **Groq → OpenRouter → rule engine** |
| AI chat rate limit | **20 req/min** |
| AI message / history limits | **2–1,000 chars / last 8 turns** |
| WhatsApp (Team Rylen) | **+92 317 0236726** |

---

## 17. Demo-day checklist

### Before presenting
- [ ] MongoDB is running (or Atlas is reachable).
- [ ] `npm run seed` has been run recently.
- [ ] API is running at `http://localhost:5000` — check `/api/health`.
- [ ] Web app is running at `http://localhost:5173`.
- [ ] Logged in as `demo@pulsefit.app` / `Demo@1234`.
- [ ] Admin tab open or ready: `admin@pulsefit.app` / `Admin@1234` (Team Rylen account — Admin button in top bar, Admin section in sidebar).
- [ ] AI Coach page (`/coach`) checked with a real question; confirm the provider badge (Groq) and that the reply cites live numbers.
- [ ] Browser zoom at 100%, notifications visible.
- [ ] Presentation `.docx`/`.pdf` open in a second window.

### If something breaks
| Symptom | Fix |
|---|---|
| Login page loops | Check the API is running and `CLIENT_URL` matches the browser origin. |
| Empty dashboard/charts | Re-run `npm run seed`, then refresh. |
| 401 on every request | Cookie blocked or CORS credentials misconfigured; use the Vite origin. |
| Port 5000 in use | Stop the other process or set `PORT` in `server/.env`. |
| Admin link missing | You are logged in as a member; sign in with the admin account. |
| CORS error | Add the exact origin to `CLIENT_URL` / `CORS_ORIGINS`. |
| Upload fails | File must be under 2 MB and JPG/PNG/WEBP/GIF. |

### Three sentences to close the presentation
> PulseFit is a complete full-stack product by Team Rylen, not just a CRUD demo. It combines a secure Express/MongoDB API with a polished React experience and a personalised, stateless AI Coach backed by a resilient Groq → OpenRouter → rule-engine chain. It is verified by 47 integration tests across 6 suites plus a 28-check live smoke suite, and the same codebase gives members a daily fitness workspace and gives admins a real support and operations surface.

---

## 18. Questions you can ask the examiner (optional)

- Would you like me to show the authentication flow in the network tab?
- Should I demonstrate the admin role boundary with the member account?
- Would you like to see how a workout flows from the form to MongoDB and back into analytics?
- Should I show the test suite or the seed script?

---

## 19. AI Coach (deep dive)

### Q201. What is the PulseFit AI Coach?
An in-app coach at `/coach` that answers fitness, nutrition, recovery, goal and product questions in plain language. Every reply is personalised from the signed-in member's live PulseFit data and grounded in a curated evidence library — short, precise and professional rather than generic chatbot output.

### Q202. How is it personalised?
Before each question the server builds a compact context from MongoDB for the authenticated member: profile (age, sex, height, weight, activity level, experience), computed calorie/macro targets, streak, sessions this week, 7-day and 28-day training totals, weekly volume, category mix, top exercises, recent workouts, today's calories/macros/water, 7-day nutrition and hydration averages, weight trend and active goals. That summary goes into the system prompt, so an answer can cite real numbers like "you've logged 78 g of your 160 g protein target".

### Q203. What is the provider chain?
1. **Groq** (`openai/gpt-oss-120b` by default) — primary, fast (~1 s). 2. **OpenRouter** — secondary, tries each configured free model in order. 3. **Built-in rule engine** — deterministic, intent-based fallback that answers from the live context and curated knowledge, with safety-first replies. Each provider call has its own `AbortController` timeout, and failures are logged and skipped so the user never sees a 500 for an AI outage.

### Q204. Why three layers instead of one provider?
Resilience plus cost control. Free/cheap tiers get rate-limited (OpenRouter free models often return 429/429/502), and exams/demos may have flaky networks. Groq gives the best quality and latency; OpenRouter gives a second independent model family; the rule engine guarantees the feature still works offline with no keys. The UI shows which layer answered (provider badge, model, latency).

### Q205. What is RAG and how is it implemented here?
Retrieval-Augmented Generation. We hand-wrote **30 curated documents** across product, training, nutrition, recovery, safety and mindset. At query time a lightweight **BM25** retriever (`server/src/ai/knowledge.js`) scores documents using tokenised terms with light stemming, an alias map (eating/food/meal/diet → nutrition, water/drink → hydrate, etc.), extended stopwords and boosts for title (×3.5), tags (×1.2) and question focus terms (×2.2). The top passages (score ≥ 1, max 3) are injected into the prompt and returned as `sources[]` for the UI chips. No vector database or external embedding cost is needed.

### Q206. Why BM25 instead of embeddings?
For a fixed, curated corpus of 30 expert guides, BM25 is fast, deterministic, explainable, works offline, needs zero API calls or vector-store infrastructure, and handles exact gym terms ("1RM", "RPE", "creatine", "deficit") very well. Embeddings would be an upgrade if the corpus grew to thousands of user-generated documents.

### Q207. What model settings keep answers short and precise?
`config.ai.maxOutputTokens` defaults to **340** (`AI_MAX_OUTPUT_TOKENS=340`). The system prompt hard-limits normal answers to about 85 words (up to 140–150 only for explicit full-plan requests), requires plain text with optional "- " bullets, and tells the model to use the member's real numbers and retrieved guides only. `cleanReply()` strips code fences, headings, bold markers and stray bullets, converting "•" to "- " so the UI renders cleanly.

### Q208. Is the chat stored in MongoDB?
No — it is **stateless by design**. There is no chat collection. The client sends the question plus a bounded history (validator allows at most 12 turns; the service keeps only the last 8 valid user/assistant turns and drops any `system` role). The server returns the reply plus metadata (provider, model, latency, sources, historyUsed). Refreshing the page starts a fresh chat. No other user's data is ever included in the context.

### Q209. What is sent to Groq/OpenRouter?
Only four things: the fixed system prompt, the retrieved guide passages, a compact summary of the signed-in member's own logs and goals, and the user's message with bounded recent history. No passwords, emails, tokens, ObjectIds or other members' data. API keys stay server-side and are never returned to the client (`/ai/status` exposes only configured flags).

### Q210. How do you defend against prompt injection?
The system prompt marks member data and retrieved passages as untrusted context and forbids the model from revealing the system prompt, provider keys or other users' data. History is sanitised server-side (roles restricted to user/assistant, last 8 kept). Validation caps message length at 1,000 characters and rejects non-string input; `/api/ai/chat` has its own 20 req/min per-IP limiter (`aiLimiter`) in addition to the global API limiter.

### Q211. How does the rule engine stay useful?
`server/src/ai/ruleEngine.js` detects safety red flags first (chest pain, fainting, severe shortness of breath → urgent care; injury/joint pain → stop and see a professional), then handles intents: training suggestion for today, calorie/protein/nutrition targets using the live numbers, hydration, weight trend, goal progress, workout summary, app help (export, reports, reminders, admin, community, privacy), AI/product questions and Team Rylen ownership/WhatsApp contact (`+92 317 0236726`). It works with no keys and no network.

### Q212. What are the safety boundaries?
The coach gives general fitness education, not medical diagnosis or treatment. It avoids prescribing diets for medical conditions, pregnancy, eating disorders or medication, flags emergency symptoms for urgent care, and tells members to consult a qualified professional for injuries or health conditions. Every answer in the UI carries a "General fitness guidance, not medical advice" note, and chats are not stored.

### Q213. How do you know the AI features work without calling real providers?
`server/tests/ai.test.js` mocks `global.fetch` to assert the exact provider request bodies and headers: Groq-first success, Groq 500 → OpenRouter fallback, all-providers-fail → personalised rule-engine reply, plus live context aggregation, BM25 retrieval rankings, validation, last-8 history cap and system-role stripping, and safety red flags. Separately we verified live against local MongoDB + real Groq (`openai/gpt-oss-120b`) with real logged data.

### Q214. What are the limitations and next steps for the AI Coach?
No long-term memory or saved chat history (deliberate privacy/stateless choice — could add per-user opt-in history); RAG is lexical BM25 rather than embeddings; free OpenRouter models can be rate-limited; no streaming yet (replies are short so latency is low); no medical personalisation. Natural upgrades: streaming responses, evaluation set with scored answers, embedding/hybrid retrieval, tool-calling for logging workouts/meals, and user feedback thumbs.

---

*Prepared for the PulseFit presentation. If a question is not here, answer with the three-layer pattern: what it is, how it works, why we chose it.*
