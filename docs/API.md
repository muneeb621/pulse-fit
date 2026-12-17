# PulseFit — API Contract

Base URL: `/api` · All responses are JSON.

**Success envelope**
```json
{ "success": true, "data": <payload>, "meta": { "page": 1, "limit": 20, "total": 42, "pages": 3 } }
```
**Error envelope**
```json
{ "success": false, "message": "Human readable message", "errors": [{ "field": "email", "message": "..." }] }
```
Operational auth/OTP errors may also include `code` (e.g. `EMAIL_NOT_VERIFIED`, `OTP_INVALID`, `OTP_EXPIRED`, `OTP_LOCKED`, `OTP_COOLDOWN`, `EMAIL_ALREADY_VERIFIED`), `retryAfterSec` (also sent as `Retry-After`), and a structured `data` payload.

Auth is via the `token` **httpOnly cookie** set by login, email verification or password reset. `Authorization: Bearer <token>` is also accepted. Accounts are created unverified and must confirm a 6-digit email OTP before a session is issued.

> OTP responses never include the code in production. Outside production, when SMTP is not configured, `data.devCode` is returned for local testing.

---

## Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `name, username, email, password, acceptTerms` | Creates an unverified account, emails a `verify_email` OTP. Returns `201` challenge (`requiresVerification`, `email`, `maskedEmail`, `cooldownSec`, `expiresInSec`) — no session. |
| POST | `/auth/verify-email` | `email, code` | Verifies the 6-digit code, marks the account verified, sets cookie and returns `user` + `token`. Errors: `OTP_INVALID` / `OTP_EXPIRED` / `OTP_LOCKED`, or `409 EMAIL_ALREADY_VERIFIED`. |
| POST | `/auth/resend-otp` | `email`, optional `purpose` (`verify_email` default, or `reset_password`) | Sends a fresh code if the account still needs it; enforces the 60s cooldown (`429 OTP_COOLDOWN` + `retryAfterSec` / `Retry-After`). Generic response for unknown or already-verified accounts. |
| POST | `/auth/login` | `identifier` (email or username), `password` | Sets cookie on success. Unverified accounts return `403` with `code: "EMAIL_NOT_VERIFIED"` and `data: { requiresVerification, emailSent, retryAfterSec, maskedEmail, … }`; a fresh code is attempted within cooldown. |
| POST | `/auth/forgot-password` | `email` | Sends a `reset_password` OTP. Always returns the same generic message for unknown emails (no account enumeration). |
| POST | `/auth/reset-password` | `email, code, newPassword` | Verifies the reset OTP, updates the password, marks the email verified, invalidates leftover codes, sets cookie and returns `user` + `token`. |
| POST | `/auth/logout` | — | Clears cookie. |
| GET | `/auth/me` | — | Current user. |
| PUT | `/auth/password` | `currentPassword, newPassword` | Requires auth. |

OTP policy: 6 digits from a CSPRNG, HMAC-SHA256 hash at rest, 10-minute expiry (TTL index), single active code per email + purpose, single use, 5 wrong-attempt limit, 60-second resend cooldown, rate-limited endpoints, and no plaintext code or SMTP address in responses/logs.

## Users
| Method | Path | Notes |
|---|---|---|
| GET | `/users/me` | profile |
| PUT | `/users/me` | `name, username, email, bio, avatar, dateOfBirth, gender, heightCm, weightKg, fitnessGoal, activityLevel` |
| PUT | `/users/me/preferences` | `units, theme, notifications{...}` |
| PUT | `/users/me/privacy` | `profilePublic, shareProgress` |
| POST | `/users/me/avatar` | multipart `avatar` (image ≤ 2MB) |
| GET | `/users/:id/public` | public profile (respects privacy) + posts count |
| POST | `/users/:id/follow` / DELETE | follow / unfollow |
| GET | `/users/search?q=` | user search |
| GET | `/users/me/export` | full JSON data export |
| DELETE | `/users/me` | delete account + all data (body: `password`) |

## Workouts
| Method | Path | Notes |
|---|---|---|
| GET | `/workouts` | `q, category, tag, favorite, from, to, sort, page, limit` |
| POST | `/workouts` | `title, category, tags, notes, durationMin, caloriesBurned, performedAt, exercises[]` |
| GET | `/workouts/:id` | one |
| PUT | `/workouts/:id` | update |
| PATCH | `/workouts/:id/favorite` | toggle |
| DELETE | `/workouts/:id` | delete |
| GET | `/workouts/meta` | categories, tags, totals |

Exercise shape: `{ name, muscleGroup, sets, reps, weight, distanceKm, durationMin, notes }`

## Nutrition
| Method | Path | Notes |
|---|---|---|
| GET | `/nutrition?date=YYYY-MM-DD` | entries + daily totals + water |
| GET | `/nutrition/range?from=&to=` | totals per day |
| POST | `/nutrition` | `date, mealType, foodName, quantity, servingSize, calories, protein, carbs, fat, notes` |
| PUT | `/nutrition/:id` | update |
| DELETE | `/nutrition/:id` | delete |
| PUT | `/nutrition/water` | `date, waterMl` |
| GET | `/nutrition/presets` | suggested foods |

## Progress
| Method | Path | Notes |
|---|---|---|
| GET | `/progress?from=&to=` | records |
| POST | `/progress` | `date, weightKg, bodyFatPct, restingHeartRate, measurements{}, performance[], notes, mood` |
| PUT | `/progress/:id` / DELETE | update / delete |
| GET | `/progress/latest` | latest record |

## Goals
`GET/POST /goals`, `GET/PUT/DELETE /goals/:id`, `PATCH /goals/:id/status`

## Dashboard & analytics
| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard` | today summary, streak, weekly activity, goals, recent workouts/meals, notifications |
| GET | `/analytics/workouts?range=30` | frequency, volume, categories, top exercises, PRs |
| GET | `/analytics/nutrition?range=30` | daily calories/macros, averages, macro split, meal distribution |
| GET | `/analytics/progress?range=90` | weight + measurements series, performance metrics |
| GET | `/search?q=&type=all\|workouts\|nutrition\|users` | global search |

## AI Coach
All routes require authentication. Chats are **stateless** — nothing is written to MongoDB.

| Method | Path | Body / Query | Notes |
|---|---|---|---|
| GET | `/ai/status` | - | Coach identity, team, provider chain (`groq`, `openrouter`, `rules`, `configured` flags, no keys), knowledge stats (`documents: 30`), `greeting`, `suggestedPrompts[]`, live coaching `snapshot` (calories, protein, water, streak, week sessions, weight trend, top goal, recent workout), `limits` |
| POST | `/ai/chat` | `{ "message": "How do I hit my remaining protein today?", "history": [{ "role": "user"\|"assistant", "content": "..." }] }` | `message` 2–1,000 chars; `history` optional array of ≤ 12 turns (server keeps the last 8 and drops `system` roles). Rate-limited to 20 req/min per IP. |

**Chat response `data`**

```json
{
  "reply": "You've logged 78 g of your 160 g protein target, leaving 82 g. …",
  "provider": "groq",
  "providerLabel": "Groq",
  "model": "openai/gpt-oss-120b",
  "latencyMs": 1180,
  "sources": [{ "id": "protein-guide", "title": "Protein: how much, when and from where", "category": "nutrition", "score": 9.6 }],
  "historyUsed": 0,
  "attempts": [{ "provider": "groq", "ok": true }],
  "contextDate": "2026-12-15"
}
```

**How a reply is produced**
1. The server builds a compact context from the signed-in member's live data (targets, streak, week/7-day/28-day training, recent workouts, top lifts, today's nutrition and water, 7-day averages, weight trend, active goals).
2. It retrieves the top three curated knowledge passages with a BM25 index over 30 hand-written guides (product, training, nutrition, recovery, safety, mindset).
3. It calls **Groq** first (`GROQ_API_KEY`), then **OpenRouter** (`OPENROUTER_API_KEY`, trying each configured model in order), with strict system instructions for short, precise, safe answers.
4. If every provider fails, it answers with the **built-in rule engine** (`provider: "rules"`, `model: "pulsefit-rules-v1"`). Emergency symptoms, medical conditions and injuries are handled with safety-first replies; general guidance is not medical advice.

Errors: `400` validation, `401` unauthenticated, `429` rate limited. Provider outages never return `500` — the response falls through the chain.

## Notifications
`GET /notifications?unread=true`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `DELETE /notifications/:id`

## Reminders
`GET/POST /reminders`, `PUT/DELETE /reminders/:id`, `PATCH /reminders/:id/toggle`

## Reports
| Method | Path | Notes |
|---|---|---|
| GET | `/reports/summary?from=&to=` or `?range=30` | aggregated report data (JSON) |
| GET | `/reports/export?type=workouts\|nutrition\|progress&from=&to=` or `?range=30` | CSV download |

## Community
| Method | Path | Notes |
|---|---|---|
| GET | `/community/posts?q=&tag=&sort=latest\|popular&page=&limit=` | feed |
| POST | `/community/posts` | `title, body, tags` |
| GET | `/community/posts/:id` | detail + replies |
| POST | `/community/posts/:id/like` | toggle like |
| POST | `/community/posts/:id/replies` | `body` |
| DELETE | `/community/posts/:id` | author only |
| DELETE | `/community/posts/:id/replies/:replyId` | author only |

## Feedback / support
`POST /feedback` (auth optional), `GET /feedback/mine`, `GET /feedback` (admin), `PATCH /feedback/:id/status` (admin), `POST /feedback/:id/replies` (admin)

## System
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | uptime, db state, env |

---

### Status codes
`200` OK · `201` Created · `400` validation · `401` unauthenticated · `403` forbidden · `404` not found · `409` conflict · `429` rate limited · `500` server error.
