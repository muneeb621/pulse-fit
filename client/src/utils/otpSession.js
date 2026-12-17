const STORAGE_KEY = 'pulsefit_otp_challenge';

/** Persist an OTP challenge so a page refresh keeps the user on track. */
export function saveOtpChallenge(challenge) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(challenge || {}));
  } catch (_err) {
    /* storage can be blocked; router state still works */
  }
}

export function readOtpChallenge() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_err) {
    return null;
  }
}

export function clearOtpChallenge() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (_err) {
    /* ignore */
  }
}

export function maskEmail(email) {
  const value = String(email || '').toLowerCase().trim();
  const [local, domain] = value.split('@');
  if (!local || !domain) return value;
  const start = local.length > 2 ? 2 : 1;
  const end = local.length > 5 ? 2 : 0;
  const hidden = '•'.repeat(Math.max(3, local.length - start - end));
  return `${local.slice(0, start)}${hidden}${end ? local.slice(-end) : ''}@${domain}`;
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}
