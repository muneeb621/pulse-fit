'use strict';

const { User, Otp } = require('../models');
const { notify } = require('../services/notificationService');
const { signToken, setAuthCookie, clearAuthCookie } = require('../services/tokenService');
const {
  PURPOSES,
  issueOtp,
  verifyOtp,
  maskEmail,
  normalizeEmail,
} = require('../services/otpService');
const config = require('../config/env');
const logger = require('../config/logger');
const { ok, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const OTP_INVALID_MESSAGE = "That code isn't valid or has expired. Request a new one.";

/** Public delivery payload shared by register/resend/login-unverified. */
function challengePayload(delivery) {
  return {
    requiresVerification: true,
    email: delivery.email,
    maskedEmail: delivery.maskedEmail,
    cooldownSec: delivery.cooldownSec,
    expiresInSec: delivery.expiresInSec,
    delivered: Boolean(delivery.delivered),
    ...(delivery.devCode ? { devCode: delivery.devCode } : {}),
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, username, email, password, acceptTerms } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const normalizedUsername = String(username).toLowerCase().trim();

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  }).select('email username');

  if (existing) {
    const field = existing.email === normalizedEmail ? 'email' : 'username';
    throw new AppError(`That ${field} is already registered.`, 409, [
      { field, message: `That ${field} is already registered.` },
    ]);
  }

  const user = await User.create({
    name,
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    isVerified: false,
    consent: { accepted: Boolean(acceptTerms), acceptedAt: acceptTerms ? new Date() : undefined },
  });

  let delivery;
  try {
    delivery = await issueOtp({
      email: normalizedEmail,
      purpose: PURPOSES.VERIFY_EMAIL,
      name: user.name,
    });
  } catch (err) {
    // Never leave an unusable unverified account blocking a retry.
    await User.deleteOne({ _id: user._id }).catch(() => {});
    throw err;
  }

  return created(res, challengePayload(delivery));
});

const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const id = String(identifier).toLowerCase().trim();

  const user = await User.findOne({ $or: [{ email: id }, { username: id }] }).select('+password');
  if (!user) throw new AppError('Incorrect email/username or password.', 401);

  const matches = await user.comparePassword(password);
  if (!matches) throw new AppError('Incorrect email/username or password.', 401);

  // Unverified accounts cannot sign in until they confirm their email code.
  if (user.isVerified === false) {
    let delivery = null;
    let retryAfterSec = 0;
    let note = '';
    try {
      delivery = await issueOtp({
        email: user.email,
        purpose: PURPOSES.VERIFY_EMAIL,
        name: user.name,
      });
    } catch (err) {
      if (err.code === 'OTP_COOLDOWN') {
        retryAfterSec = err.retryAfterSec || config.otp.resendCooldownSec;
        note = `Your email isn't verified yet. We already sent a code recently — you can request another in ${retryAfterSec}s.`;
      } else {
        logger.error('Could not send verification code during login', { message: err.message, code: err.code });
        note = "Your email isn't verified yet. We couldn't send a new code right now — try resending in a moment.";
      }
    }

    const data = {
      requiresVerification: true,
      emailSent: Boolean(delivery),
      retryAfterSec: delivery ? delivery.cooldownSec : retryAfterSec,
      maskedEmail: delivery ? delivery.maskedEmail : maskEmail(user.email),
      ...(delivery
        ? {
            cooldownSec: delivery.cooldownSec,
            expiresInSec: delivery.expiresInSec,
            ...(delivery.devCode ? { devCode: delivery.devCode } : {}),
          }
        : {}),
    };
    const message =
      note ||
      `Your email isn't verified yet. We sent a new 6-digit code to ${data.maskedEmail}.`;

    return res.status(403).json({ success: false, code: 'EMAIL_NOT_VERIFIED', message, data });
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  return ok(res, { user: user.toPublicJSON(), token });
});

/** Confirm the 6-digit code sent at registration (or re-sent at login). */
const verifyEmail = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError(OTP_INVALID_MESSAGE, 400, undefined, { code: 'OTP_INVALID' });
  }
  if (user.isVerified) {
    throw new AppError('Your email is already verified. Please sign in.', 409, undefined, {
      code: 'EMAIL_ALREADY_VERIFIED',
    });
  }

  await verifyOtp({ email, purpose: PURPOSES.VERIFY_EMAIL, code: req.body.code });

  user.isVerified = true;
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await notify({
    user: user._id,
    type: 'system',
    title: 'Welcome to PulseFit 🎉',
    message: 'Your email is verified. Log your first workout to start your streak.',
    link: '/workouts',
  });
  await Otp.deleteMany({ email }).catch(() => {});

  const token = signToken(user._id);
  setAuthCookie(res, token);
  return ok(res, { user: user.toPublicJSON(), token });
});

/** Re-send a verification or password-reset code (rate-limited + cooldown). */
const resendOtp = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const purpose = req.body.purpose || PURPOSES.VERIFY_EMAIL;
  const genericMessage =
    purpose === PURPOSES.RESET_PASSWORD
      ? 'If an account exists for that email, a new reset code is on its way.'
      : 'If that account still needs verification, a new code is on its way.';

  const user = await User.findOne({ email });

  // Do not reveal whether an account exists for reset flows, and never send
  // verification codes to already-verified accounts.
  if (!user || (purpose === PURPOSES.VERIFY_EMAIL && user.isVerified)) {
    return ok(res, {
      sent: true,
      maskedEmail: maskEmail(email),
      cooldownSec: config.otp.resendCooldownSec,
      expiresInSec: config.otp.ttlMinutes * 60,
      message: genericMessage,
    });
  }

  const delivery = await issueOtp({ email, purpose, name: user.name });
  return ok(res, { ...challengePayload(delivery), sent: true, message: genericMessage });
});

/** Request a password-reset code. Always responds generically for unknown emails. */
const forgotPassword = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const genericMessage = 'If an account exists for that email, a reset code is on its way.';
  const user = await User.findOne({ email });

  if (!user) {
    return ok(res, {
      sent: true,
      maskedEmail: maskEmail(email),
      cooldownSec: config.otp.resendCooldownSec,
      expiresInSec: config.otp.ttlMinutes * 60,
      message: genericMessage,
    });
  }

  const delivery = await issueOtp({ email, purpose: PURPOSES.RESET_PASSWORD, name: user.name });
  return ok(res, { ...challengePayload(delivery), sent: true, message: genericMessage });
});

/** Verify a reset code and set a new password in one atomic step. */
const resetPassword = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { code, newPassword } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError(OTP_INVALID_MESSAGE, 400, undefined, { code: 'OTP_INVALID' });
  }

  await verifyOtp({ email, purpose: PURPOSES.RESET_PASSWORD, code });

  user.password = newPassword;
  user.isVerified = true; // Possession of the mailbox is now proven.
  user.lastLoginAt = new Date();
  await user.save();

  // Any leftover codes for this address are no longer usable.
  await Otp.deleteMany({ email }).catch(() => {});

  await notify({
    user: user._id,
    type: 'system',
    title: 'Password updated',
    message: 'Your PulseFit password was reset via email verification. If this wasn’t you, contact Team Rylen right away.',
    link: '/settings',
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  return ok(res, { user: user.toPublicJSON(), token, message: 'Password updated. You are signed in.' });
});

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return ok(res, { message: 'Signed out' });
});

const me = asyncHandler(async (req, res) => ok(res, { user: req.user.toPublicJSON() }));

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new AppError('Account not found', 404);

  const matches = await user.comparePassword(currentPassword);
  if (!matches) throw new AppError('Your current password is incorrect.', 400);

  user.password = newPassword;
  await user.save();

  return ok(res, { message: 'Password updated successfully.' });
});

module.exports = {
  register,
  login,
  verifyEmail,
  resendOtp,
  forgotPassword,
  resetPassword,
  logout,
  me,
  changePassword,
};
