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
Test Suites: 5 passed, 5 total
Tests:       33 passed, 33 total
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
- **Deterministic auth.** Users are created through `POST /api/auth/register`, then requests use the returned Bearer token.
- **Rate limits disabled.** `NODE_ENV=test` causes the rate-limit middleware to skip, so the suite can make many requests quickly.
- **Serial execution.** The npm script uses `--runInBand` to keep database state predictable.

---

## 3. Coverage

### `health.test.js`
- `GET /api/health` returns service, environment, uptime and database state.
- Unknown `/api/*` routes return a JSON **404** (not an auth error). This is a regression test for the catch-all insights router.

### `auth.test.js`
- Successful registration: response shape, no password leak, JWT returned, httpOnly cookie set.
- Duplicate email and duplicate username return **409** with the offending field.
- Invalid registration payloads return **400** with field-level errors.
- Login by email and by username.
- Incorrect credentials return the same generic **401** message for unknown users and wrong passwords.
- Protected routes reject missing and malformed tokens.
- Password change succeeds, invalidates the old password and accepts the new one.
- Password change with the wrong current password is rejected.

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

---

## 4. Test environment

`npm test` sets `NODE_ENV=test` via `cross-env`. This:

- Skips rate limiting.
- Disables Morgan request logging.
- Prevents production-only behaviour (secure cookies, SPA serving).
- Lets `server/tests/setup.js` own the database connection.

The setup file also provides a fallback `JWT_SECRET` so tokens work without a local `.env`.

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
