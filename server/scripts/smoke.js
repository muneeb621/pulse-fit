'use strict';

/**
 * Lightweight API smoke test against a running server.
 * Usage: node scripts/smoke.js [baseUrl]
 */

const BASE = process.argv[2] || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  let body = null;
  const text = await res.text();
  try {
    body = JSON.parse(text);
  } catch (_err) {
    body = text.slice(0, 120);
  }
  return { status: res.status, body, headers: res.headers };
}

(async () => {
  const health = await request('/health');
  console.log(`GET  /health                         → ${health.status}`);

  const login = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'demo@pulsefit.app', password: 'Demo@1234' }),
  });
  console.log(`POST /auth/login                     → ${login.status}`);
  if (login.status !== 200) {
    console.log(JSON.stringify(login.body, null, 2));
    process.exit(1);
  }
  const token = login.body.data.token;
  const headers = { Authorization: `Bearer ${token}` };

  const checks = [
    '/auth/me',
    '/dashboard',
    '/workouts?limit=5',
    '/workouts/meta',
    '/nutrition',
    '/nutrition/range',
    '/nutrition/presets',
    '/progress?limit=5',
    '/progress/latest',
    '/goals',
    '/notifications?limit=5',
    '/reminders',
    '/analytics/workouts?range=30',
    '/analytics/nutrition?range=30',
    '/analytics/progress?range=90',
    '/reports/summary',
    '/community/posts?limit=5',
    '/users/search?q=maya',
    '/feedback/mine',
    '/search?q=bench',
  ];

  let failed = 0;
  for (const path of checks) {
    const res = await request(path, { headers });
    if (res.status !== 200) failed += 1;
    console.log(`${res.status === 200 ? 'OK  ' : 'FAIL'} ${path.padEnd(36)} → ${res.status}`);
    if (res.status !== 200) console.log(JSON.stringify(res.body, null, 2));
  }

  // Admin feedback moderation (role-gated)
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin@pulsefit.app', password: 'Admin@1234' }),
  });
  const adminHeaders = adminLogin.status === 200 ? { Authorization: `Bearer ${adminLogin.body.data.token}` } : null;
  const adminList = adminHeaders
    ? await request('/feedback?q=apple&status=in_progress&category=feature', { headers: adminHeaders })
    : { status: 0 };
  const adminMatch = adminList.status === 200 && (adminList.body?.data?.items?.length || 0) >= 1;
  if (!adminMatch) failed += 1;
  console.log(`${adminMatch ? 'OK  ' : 'FAIL'} GET  /feedback (admin search)       → ${adminList.status}`);

  const forbidden = await request('/feedback', { headers });
  if (forbidden.status !== 403) failed += 1;
  console.log(`${forbidden.status === 403 ? 'OK  ' : 'FAIL'} GET  /feedback (member blocked)     → ${forbidden.status}`);

  // Create → update → delete a workout
  const create = await request('/workouts', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Smoke Test Session',
      category: 'strength',
      durationMin: 30,
      exercises: [{ name: 'Bench Press', sets: 3, reps: 10, weight: 60 }],
    }),
  });
  console.log(`${create.status === 201 ? 'OK  ' : 'FAIL'} POST /workouts (create)              → ${create.status}`);
  if (create.status === 201) {
    const id = create.body.data.workout._id;
    const update = await request(`/workouts/${id}`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Smoke Test Updated' }),
    });
    const del = await request(`/workouts/${id}`, { method: 'DELETE', headers });
    console.log(`${update.status === 200 ? 'OK  ' : 'FAIL'} PUT  /workouts/:id (update)         → ${update.status}`);
    console.log(`${del.status === 200 ? 'OK  ' : 'FAIL'} DEL  /workouts/:id (delete)         → ${del.status}`);
  }

  // CSV export
  const csv = await request('/reports/export?type=workouts&range=30', { headers });
  console.log(`${csv.status === 200 ? 'OK  ' : 'FAIL'} GET  /reports/export (csv)          → ${csv.status} (${String(csv.body).length} bytes)`);

  console.log(failed ? `\n❌ ${failed} endpoint(s) failed` : '\n✅ All smoke checks passed');
  process.exit(failed ? 1 : 0);
})();
