'use strict';

/**
 * One-time password service (email verification + password reset).
 *
 * Security properties:
 * - 6-digit codes from a CSPRNG, stored only as an HMAC-SHA256 digest
 *   keyed with a server secret (never plaintext in the database).
 * - 10-minute expiry, single use, max 5 verification attempts, 60-second
 *   resend cooldown and automatic invalidation of older codes.
 * - Cooldown, attempts and consumption are enforced server-side.
 */

const crypto = require('crypto');
const mongoose = require('mongoose');
const config = require('../config/env');
const { Otp } = require('../models');
const AppError = require('../utils/AppError');
const { sendOtpEmail } = require('./emailService');

const PURPOSES = {
  VERIFY_EMAIL: 'verify_email',
  RESET_PASSWORD: 'reset_password',
};

const OTP_LENGTH = 6;

function normalizeEmail(email) {
  return String(email || '').toLowerCase().trim();
}

function maskEmail(email) {
  const normalized = normalizeEmail(email);
  const [local, domain] = normalized.split('@');
  if (!local || !domain) return normalized;
  const visibleStart = local.length > 2 ? 2 : 1;
  const visibleEnd = local.length > 5 ? 2 : 0;
  const hidden = '•'.repeat(Math.max(3, local.length - visibleStart - visibleEnd));
  const tail = visibleEnd ? local.slice(-visibleEnd) : '';
  return `${local.slice(0, visibleStart)}${hidden}${tail}@${domain}`;
}

function generateCode() {
  return String(crypto.randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, '0');
}

function hashCode(otpId, purpose, code) {
  return crypto
    .createHmac('sha256', config.otp.pepper)
    .update(`${String(otpId)}:${purpose}:${String(code)}`)
    .digest('hex');
}

function hashesMatch(expectedHex, candidateHex) {
  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const candidate = Buffer.from(candidateHex, 'hex');
    return expected.length > 0 && expected.length === candidate.length && crypto.timingSafeEqual(expected, candidate);
  } catch (_err) {
    return false;
  }
}

function cooldownError(retryAfterSec) {
  return new AppError(
    `Please wait ${retryAfterSec} second${retryAfterSec === 1 ? '' : 's'} before requesting another code.`,
    429,
    undefined,
    { code: 'OTP_COOLDOWN', retryAfterSec }
  );
}

/**
 * Create and deliver a fresh OTP for `email` + `purpose`.
 * Returns safe delivery metadata; `devCode` is only present outside production
 * when no real mailbox transport is configured.
 */
async function issueOtp({ email, purpose, name }) {
  if (!Object.values(PURPOSES).includes(purpose)) {
    throw new AppError('Invalid verification purpose.', 400);
  }
  const normalized = normalizeEmail(email);
  if (!normalized) throw new AppError('Email is required.', 400);

  const now = new Date();
  const cooldownMs = config.otp.resendCooldownSec * 1000;
  const latest = await Otp.findOne({ email: normalized, purpose }).sort({ createdAt: -1 });

  if (latest) {
    const elapsed = now.getTime() - new Date(latest.createdAt).getTime();
    if (elapsed < cooldownMs) {
      const retryAfterSec = Math.max(1, Math.ceil((cooldownMs - elapsed) / 1000));
      throw cooldownError(retryAfterSec);
    }
  }

  // Only the newest code may ever be used.
  await Otp.deleteMany({ email: normalized, purpose });

  const otpId = new mongoose.Types.ObjectId();
  const code = generateCode();
  const ttlMs = config.otp.ttlMinutes * 60 * 1000;

  await Otp.create({
    _id: otpId,
    email: normalized,
    purpose,
    codeHash: hashCode(otpId, purpose, code),
    expiresAt: new Date(now.getTime() + ttlMs),
    attempts: 0,
    maxAttempts: config.otp.maxAttempts,
  });

  try {
    const delivery = await sendOtpEmail({
      to: normalized,
      name,
      code,
      purpose,
      ttlMinutes: config.otp.ttlMinutes,
    });

    return {
      email: normalized,
      maskedEmail: maskEmail(normalized),
      cooldownSec: config.otp.resendCooldownSec,
      expiresInSec: Math.floor(ttlMs / 1000),
      delivered: Boolean(delivery?.delivered),
      ...(delivery?.delivered ? {} : delivery?.devCode ? { devCode: delivery.devCode } : {}),
    };
  } catch (err) {
    // Do not leave an unsent code consuming the resend cooldown.
    await Otp.deleteOne({ _id: otpId }).catch(() => {});
    throw err;
  }
}

/**
 * Verify a submitted code against the latest active OTP for `email` + `purpose`.
 * Increments attempts on mismatch; atomically consumes the code on success.
 */
async function verifyOtp({ email, purpose, code }) {
  const normalized = normalizeEmail(email);
  const submitted = String(code == null ? '' : code).trim();
  const latest = await Otp.findOne({ email: normalized, purpose }).sort({ createdAt: -1 });

  const invalid = (message, statusCode = 400, errorCode = 'OTP_INVALID', extra = {}) =>
    new AppError(message, statusCode, undefined, { code: errorCode, ...extra });

  if (!latest || latest.consumedAt) {
    throw invalid('That code is no longer valid. Request a new one.');
  }
  if (new Date(latest.expiresAt).getTime() <= Date.now()) {
    throw invalid('That code has expired. Request a new one.', 400, 'OTP_EXPIRED');
  }
  if (latest.attempts >= latest.maxAttempts) {
    throw invalid('Too many incorrect attempts. Request a new code.', 429, 'OTP_LOCKED');
  }

  const candidateHash = hashCode(latest._id, purpose, submitted);
  if (!hashesMatch(latest.codeHash, candidateHash)) {
    const updated = await Otp.findByIdAndUpdate(
      latest._id,
      { $inc: { attempts: 1 } },
      { new: true }
    );
    const remaining = Math.max(0, (updated?.maxAttempts || latest.maxAttempts) - (updated?.attempts || 1));
    if (remaining <= 0) {
      throw invalid('Too many incorrect codes. Request a new code.', 429, 'OTP_LOCKED');
    }
    throw invalid(`That code isn't right. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`);
  }

  // Atomic single-use consume: a concurrent request loses the race.
  const consumed = await Otp.findOneAndUpdate(
    { _id: latest._id, consumedAt: null },
    { $set: { consumedAt: new Date() } },
    { new: true }
  );
  if (!consumed) {
    throw invalid('That code has already been used. Request a new one.');
  }
  return consumed;
}

/** Remaining cooldown (seconds) before another code can be sent for this email + purpose. */
async function getResendCooldown(email, purpose) {
  const latest = await Otp.findOne({ email: normalizeEmail(email), purpose }).sort({ createdAt: -1 }).select('createdAt');
  if (!latest) return 0;
  const elapsed = Date.now() - new Date(latest.createdAt).getTime();
  const cooldownMs = config.otp.resendCooldownSec * 1000;
  return elapsed >= cooldownMs ? 0 : Math.max(1, Math.ceil((cooldownMs - elapsed) / 1000));
}

module.exports = {
  PURPOSES,
  issueOtp,
  verifyOtp,
  getResendCooldown,
  maskEmail,
  normalizeEmail,
};
