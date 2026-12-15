'use strict';

const { User } = require('../models');
const { notify } = require('../services/notificationService');
const { signToken, setAuthCookie, clearAuthCookie } = require('../services/tokenService');
const { ok, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const register = asyncHandler(async (req, res) => {
  const { name, username, email, password, acceptTerms } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();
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
    consent: { accepted: Boolean(acceptTerms), acceptedAt: acceptTerms ? new Date() : undefined },
    lastLoginAt: new Date(),
  });

  await notify({
    user: user._id,
    type: 'system',
    title: 'Welcome to PulseFit 🎉',
    message: 'Your journey starts now. Log your first workout to build your streak.',
    link: '/workouts',
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  return created(res, { user: user.toPublicJSON(), token });
});

const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const id = String(identifier).toLowerCase().trim();

  const user = await User.findOne({ $or: [{ email: id }, { username: id }] }).select('+password');
  if (!user) throw new AppError('Incorrect email/username or password.', 401);

  const matches = await user.comparePassword(password);
  if (!matches) throw new AppError('Incorrect email/username or password.', 401);

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  return ok(res, { user: user.toPublicJSON(), token });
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

module.exports = { register, login, logout, me, changePassword };
