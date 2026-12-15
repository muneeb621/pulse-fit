'use strict';

/** 'YYYY-MM-DD' → Date at UTC midnight. Returns null for invalid input. */
function parseDateOnly(value) {
  if (!value) return null;
  const str = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const date = new Date(`${str}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date → 'YYYY-MM-DD' (UTC). */
function toDateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().slice(0, 10);
}

function startOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function startOfWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay(); // 0 Sun
  const diff = day === 0 ? 6 : day - 1; // Monday start
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}

/** Inclusive list of date keys between two dates. */
function dateRangeKeys(from, to) {
  const keys = [];
  let cursor = new Date(from);
  const end = new Date(to);
  let guard = 0;
  while (cursor <= end && guard < 1000) {
    keys.push(toDateKey(cursor));
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return keys;
}

/** Validate + normalise a range query (defaults to last N days). */
function resolveRange(query, defaultDays = 30, maxDays = 366) {
  const to = parseDateOnly(query.to) || startOfToday();
  const days = Math.min(maxDays, Math.max(1, parseInt(query.range, 10) || defaultDays));
  const from = parseDateOnly(query.from) || addDays(to, -(days - 1));
  return { from, to, days };
}

module.exports = {
  parseDateOnly,
  toDateKey,
  startOfToday,
  addDays,
  startOfWeek,
  dateRangeKeys,
  resolveRange,
};
