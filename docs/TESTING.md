# PulseFit — Testing Guide

PulseFit ships with an integration test suite that exercises the real Express app over HTTP with Supertest and an isolated in-memory MongoDB.

---

## 1. Run the tests

From the repository root:

```bash
npm test
```

Or directly in the server workspace:

```bash
npm run test -w server
```

The first run may take a minute while `mongodb-memory-server` downloads a MongoDB binary. Later runs take roughly 20 seconds.

Expected result:

```
Test Suites: 6 passed, 6 total
Tests:       47 passed, 47 total
```

---

## 2. How the suite works

| Piece | Role |
|---|---|
| `server/jest.config.js` | Node environment, test roots, setup file, generous timeout. |
| `server/tests/setup.js` | Starts `mongodb-memory-server`, connects Mongoose, clears collections after each test, drops the database and disconnects at the end. |
| `server/tests/helpers.js` | Boots the app, registers users, builds auth headers, and provides workout/nutrition factories. |
| `server/tests/*.test.js` | Feature suites. |

Key properties:

- **No external services required.** Tests do not use your development database or the running API.
- **Real HTTP.** Requests go through routing, middleware, validation, controllers and models — not mocked handlers.
- **Isolated.** Every test starts with empty collections; demo seed data is never touched.
- **Deterministic auth.** Users are created through `POST /api/auth/register` and completed with `POST /api/auth/verify-email` using the test-mode `devCode`; requests then use the returned Bearer token. Tests can opt out with `registerUser({ autoVerify: false })` to exercise OTP flows directly.
- **Isolated OTP delivery.** `NODE_ENV=test` disables real SMTP, so no email is sent; the test helper returns `devCode` for verification.
- **Rate limits disabled.** `NODE_ENV=test` causes the rate-limit middleware to skip, so the suite can make many requests quickly.
- **Serial execution.** The npm script uses `--runInBand` to keep database state predictable.

---

## 3. Coverage

### `health.test.js`
- `GET /api/health` returns service, environment, uptime and database state.
- Unknown `/api/*` routes return a JSON **404** (not an auth error). This is a regression test for the catch-all insights router.

### `auth.test.js`
- Two-step registration: account starts unverified, no session cookie/token is issued, OTP row stores only an HMAC hash, and email is sent/delivered through the OTP service.
- Logging in before verification returns `403 EMAIL_NOT_VERIFIED` with a verification challenge (and can trigger a fresh code).
- Email verification with the right 6-digit code verifies the account, consumes the code, sets the httpOnly session cookie and allows `/api/auth/me`; replaying the code returns `409 EMAIL_ALREADY_VERIFIED`.
- Wrong codes increment attempts and are rejected; the fifth wrong attempt locks the OTP (`429 OTP_LOCKED`) even if the correct code is later supplied.
- Resend cooldown returns `429 OTP_COOLDOWN` with `Retry-After`; after the cooldown a new code is sent, only one active code remains, and the old code stops working.
- Forgot-password returns a generic response for unknown emails (no enumeration); reset with a valid code updates the password, signs the member in, invalidates the old password and blocks replay.
- OTP email renderer produces Team Rylen branded HTML + text, escapes injected names, includes expiry copy and never leaks the sending mailbox address.
- Validation, duplicate email/username, login by email or username, generic wrong-credential errors, protected routes, password change and taken usernames.

### `workouts.test.js`
- Every workout route requires authentication.
- Create normalises tags (trim, lowercase, deduplicate) and computes volume (`sets × reps × weight`).
- Creating a completed workout emits a workout notification that links back to the log.
- Validation rejects missing titles, invalid categories and unnamed exercises.
- List supports pagination, category filtering, text search and favourites.
- Get, update, favourite toggle and delete round-trip.
- Metadata endpoint returns categories, tags, totals and weekly count.
- **Cross-user isolation:** another user cannot read, update or delete someone else's workout (all return **404**), and the original remains intact.

### `nutrition.test.js`
- Authentication is required.
- An empty day returns four meal buckets, zero totals and calculated targets.
- Entries aggregate into daily totals and per-meal buckets.
- Invalid meal types and empty food names are rejected.
- Update and delete round-trip.
- Water tracking upserts and updates; negative values are rejected.
- Date-range endpoint zero-fills days and includes the logged calories.
- **Cross-user isolation** for updates and deletes.
- Food presets are available for quick logging.

### `feedback.test.js`
- Members can submit a ticket and see it in `GET /api/feedback/mine`.
- Non-admins are blocked from the moderation list, status changes and replies (**403**).
- Admins can list all tickets with global status counts, text search (`q`) and category/status filters.
- Admin replies append to the conversation, move an `open` ticket to `in_progress`, and notify the member.
- Status changes resolve a ticket; invalid statuses and malformed ticket ids return **400**.

### `ai.test.js` (AI Coach)
- `GET /api/ai/status` and `POST /api/ai/chat` require authentication; unauthenticated calls never touch a provider.
- Status returns the active provider, the three-step chain metadata, knowledge stats (30 documents), a live snapshot (calories, protein, water, weight, top goal), greeting and suggested prompts — and never exposes API keys.
- The live context builder aggregates the member's real data from MongoDB: training week/7-day/28-day totals, volume, category mix, top exercises, recent workouts, today's nutrition and water, active goals and weight trend.
- BM25 retrieval ranks the right curated passage first (protein, hydration, CSV export) and returns nothing for gibberish queries.
- Validation rejects empty, too-short, non-string and >1,000-character messages, non-array history and history longer than 12 entries.
- **Groq success path:** request goes to Groq with the system prompt, retrieved passages, live member context, bounded history (system roles stripped) and the user message; provider, model, sources and latency are returned.
- **Fallback step 1:** when Groq returns 500, OpenRouter is called next with the expected headers and first configured model, and its answer is returned.
- **Fallback step 2:** when every provider fails (network error), the built-in rule engine answers with a short, personalised reply citing the member's protein numbers, and the attempt chain is reported.
- **History safety:** only the last 8 valid turns are kept and injected `system` messages are ignored.
- **Rule engine safety:** chest pain/fainting returns an urgent-care message; knee pain advises stopping and seeing a physiotherapist; product questions are answered locally.

Provider HTTP calls are mocked via `global.fetch` in tests, so the suite needs no API keys or network access.

---

## 4. Test environment

`npm test` sets `NODE_ENV=test` via `cross-env`. This:

- Skips rate limiting.
- Disables Morgan request logging.
- Prevents production-only behaviour (secure cookies, SPA serving).
- Lets `server/tests/setup.js` own the database connection.
- Disables SMTP delivery so OTP tests never send real email; `config.mail.configured` is always false under test.

The setup file also provides a fallback `JWT_SECRET` so tokens work without a local `.env`. The AI tests override the provider keys and timeouts inside `beforeEach` and restore them afterwards, so the real `server/.env` keys are never used by the suite.

---

## 5. Useful commands

```bash
# Run everything
npm test

# Run one suite
npx jest tests/auth.test.js --runInBand --forceExit

# Run tests matching a name
npx jest -t "isolates workouts" --runInBand --forceExit

# Verbose output
npx jest --runInBand --forceExit --verbose
```

Run these from `server/`, or prefix with `npm exec -w server --`.

---

## 6. Adding a test

1. Create `server/tests/<feature>.test.js`.
2. Import the helpers:

```js
const { app, request, auth, registerUser } = require('./helpers');
```

3. Register a user in `beforeEach` and use the token:

```js
let token;

beforeEach(async () => {
  ({ token } = await registerUser());
});

it('does the thing', async () => {
  const response = await request(app)
    .get('/api/goals')
    .set(auth(token));

  expect(response.status).toBe(200);
});
```

4. Prefer assertions on the public contract (`success`, `data`, `meta`, `errors`) rather than internal Mongoose details.
5. Add at least one **authorization** case for any new user-owned resource.

`setup.js` clears all collections after each test automatically, so no manual cleanup is needed.

---

## 7. Troubleshooting

### The first run hangs or fails downloading MongoDB

`mongodb-memory-server` needs to download a binary once. Check your network/proxy. You can redirect the cache:

```powershell
$env:MONGOMS_DOWNLOAD_DIR = "C:\path\to\mongo-binaries"
npm test
```

If downloads are impossible, point `server/tests/setup.js` at a local MongoDB test database instead of the memory server. Keep it separate from development data.

### `Jest did not exit one second after...`

The suite already runs with `--forceExit` and `--detectOpenHandles`. If you add long-lived timers or sockets, clean them up in `afterAll`.

### Tests pass individually but fail together

State is normally cleared between tests. If you introduce module-level caches or shared mutable fixtures, reset them in `beforeEach`.

### Rate limiting interferes

Only happens outside `NODE_ENV=test`. Use the provided npm script or set `NODE_ENV=test` yourself.

### Port conflicts

The integration suite does not bind a port — Supertest calls the Express app directly. If you see a port error, it is coming from a separate dev server, not the tests.

---

## 8. Manual verification

In addition to automated tests, `server/scripts/smoke.js` exercises a **running** API with seeded data:

```bash
npm run seed
npm run dev:server   # in another terminal
node server/scripts/smoke.js
```

It covers the primary read paths plus workout create/update/delete and CSV export, and exits non-zero if any check fails.
