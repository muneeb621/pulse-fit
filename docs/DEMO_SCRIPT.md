# PulseFit — Demo Video Script

A ready-to-record walkthrough of the finished application. Total runtime: **4–5 minutes**.

> Record at 1440×900 or 1280×720. Use the seeded demo account so every screen has data.

---

## Before you hit record

```bash
npm run seed
npm run dev
```

- Open http://localhost:5173
- Sign in as `demo@pulsefit.app` / `Demo@1234`
- For the admin segment, sign in as `admin@pulsefit.app` / `Admin@1234`
- Other member accounts (`maya@`, `jordan@`, `sofia@`, `marcus@`, `priya@`, `elena@`, `daniel@pulsefit.app`) all use `Demo@1234`
- Close extra tabs; zoom the browser to 100%

---

## 0:00 — Intro (15s)

Show the landing page.

> "PulseFit is a full-stack fitness tracker — train smarter, live stronger. It is a product by Team Rylen — a four-person team led by Rylen: React front end, Express MVC API, MongoDB with Atlas-primary and local fallback, and a personalised AI Coach."

Scroll slowly through the hero, AI Coach showcase, features and the Team Rylen card with the WhatsApp contact (+92 317 0236726).

---

## 0:15 — Sign in (10s)

Click **Sign in**, enter the demo credentials, submit.

> "Sessions use a JWT in an httpOnly cookie, passwords are bcrypt-hashed, sign-up and password resets are protected by emailed one-time codes, and auth routes are rate-limited."

---

## 0:25 — Dashboard (30s)

Land on **Dashboard**.

> "Everything here is real data: today's calories and macros, water, workout streak, weekly activity, 30-day weight change, active goals and today's reminders."

Hover a chart, click a goal ring, then click **Recent workouts →** to jump to the log.

---

## 0:55 — AI Coach (40s)

- Click **Open AI Coach** on the dashboard banner (or **AI Coach** in the sidebar).
- Point out the greeting, the **coaching snapshot** sidebar (targets, streak, week sessions, weight trend, top goal) and the suggested prompts.
- Ask: "What should I train today?" — wait for the reply.
- Show the **provider badge** (Groq), source chips and latency under the answer.
- Ask a follow-up: "How much protein do I have left?" — point out the live numbers.
- Click **New chat**; mention the chain **Groq → OpenRouter → rule engine** and that chats are stateless.

> "Every answer is built from my own live logs plus a curated 30-guide evidence library — and if a provider is down, the built-in rule engine still answers with my real numbers."

---

## 1:35 — Workouts (35s)

- Click **Log workout**.
- Title: "Morning push", category **Strength**, 45 min, 320 kcal, tag `push`.
- Add an exercise: **Bench press**, 4 sets × 8 reps × 60 kg.
- Save.
- Show the new card, then open it, **favourite** it, and edit the duration.
- Point out search, category filter and sort controls.

> "Volume is computed automatically and feeds analytics and personal records."

---

## 2:10 — Nutrition (30s)

- Open **Nutrition**.
- Click **Add food** on Breakfast, pick a preset, set quantity, save.
- Show calories/macros update and the water tracker (`+250 ml`).
- Move to the previous day with the date arrows.

> "Targets are estimated from body stats, activity level and goal."

---

## 2:35 — Progress (25s)

- Open **Progress** → **Log check-in**.
- Weight 74.2 kg, body fat 17%, waist 81 cm, add a performance metric "5 km time 24:30".
- Save, then show the weight chart and the measurement comparison.

---

## 3:00 — Analytics (25s)

- Open **Analytics**.
- Toggle **7 / 30 / 90** days.
- Walk the **Training**, **Nutrition** and **Body** tabs.
- Point out frequency chart, macro split and personal records.

---

## 3:25 — Goals & reminders (20s)

- **Goals** → **New goal**: "Bench 80 kg", type strength, start 60, target 80, deadline in 8 weeks.
- Save, then show the progress ring.
- **Reminders** → show an existing reminder, toggle it off/on.

---

## 3:45 — Community (20s)

- Open **Community**.
- Like a post, open it, add a reply.
- Visit a member's public profile, click **Follow**.

> "This drives follower and reply notifications."

---

## 4:05 — Notifications & search (15s)

- Open the bell → **Notifications**. Mark one read, then **Mark all read**.
- Use the top-bar search: type `bench`.

---

## 4:20 — Reports & export (20s)

- Open **Reports**, choose **30 days**.
- Show the summary cards and workout table.
- Click **Download PDF** (opens/downloads the branded report).
- Click **Workout CSV** to download.

---

## 4:40 — Settings & support (20s)

- **Settings → Preferences**: switch units to imperial, theme to light, back to dark.
- **Privacy**: show public-profile and progress-sharing toggles.
- **Support**: point out the **WhatsApp Team Rylen (+92 317 0236726)** card, open a ticket, show the FAQ and ticket history.

---

## 5:00 — Outro (15s)

> "PulseFit by Team Rylen: full CRUD across training, nutrition and body data; analytics, goals, reminders, community, reports, support and a personalised AI Coach with a Groq → OpenRouter → rule-engine chain — all behind a validated, rate-limited REST API. Tests: 47 passing across 6 suites. Build: green."

Show the README or the `npm test` output briefly, then end.

---

## Optional B-roll

- Mobile view: resize to 390 px wide, show the bottom navigation.
- Light theme dashboard.
- Terminal running `npm test` and `node server/scripts/smoke.js`.
- Atlas connection log line on startup.

---

## Checklist

- [ ] Demo data seeded
- [ ] Both services running
- [ ] Signed in as the demo account
- [ ] Browser zoom at 100%
- [ ] Notifications visible in the recording
- [ ] Exported PDF and CSV shown
- [ ] No real personal data on screen
