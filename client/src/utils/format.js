import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00`);
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : new Date(value);
}

export function formatDate(value, pattern = 'MMM d, yyyy') {
  const date = toDate(value);
  return date && isValid(date) ? format(date, pattern) : '—';
}

export function formatDateTime(value) {
  return formatDate(value, 'MMM d, yyyy · h:mm a');
}

export function formatShortDate(value) {
  return formatDate(value, 'EEE, MMM d');
}

export function formatRelative(value) {
  const date = toDate(value);
  if (!date || !isValid(date)) return '—';
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatNumber(value, options = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, ...options }).format(num);
}

export function formatDuration(minutes) {
  const mins = Math.round(Number(minutes) || 0);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function formatVolume(kg) {
  const value = Number(kg) || 0;
  if (value >= 1000) return `${formatNumber(value / 1000, { maximumFractionDigits: 1 })}t`;
  return `${formatNumber(value, { maximumFractionDigits: 0 })} kg`;
}

export function todayKey() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function toDateKey(value) {
  const date = toDate(value);
  return date && isValid(date) ? format(date, 'yyyy-MM-dd') : '';
}

export function shiftDateKey(key, days) {
  const date = toDate(key) || new Date();
  date.setDate(date.getDate() + days);
  return format(date, 'yyyy-MM-dd');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}

export function percent(value, total) {
  if (!total) return 0;
  return clamp(Math.round((Number(value) / Number(total)) * 100), 0, 100);
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function pluralize(count, word, plural) {
  return `${count} ${count === 1 ? word : plural || `${word}s`}`;
}
