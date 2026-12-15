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

Auth is via the `token` **httpOnly cookie** set by login/register. `Authorization: Bearer <token>` is also accepted.

---

## Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `name, username, email, password, acceptTerms` | sets cookie, returns user + token |
| POST | `/auth/login` | `identifier` (email or username), `password` | sets cookie |
| POST | `/auth/logout` | — | clears cookie |
| GET | `/auth/me` | — | current user |
| PUT | `/auth/password` | `currentPassword, newPassword` | requires auth |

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
