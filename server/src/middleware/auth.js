'use strict';

const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function extractToken(req) {
  const cookieToken = req.cookies ? req.cookies[config.cookieName] : null;
  if (cookieToken) return cookieToken;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

/** Require a valid session. Attaches `req.user`. */
const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError('Authentication required', 401);

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch (_err) {
    throw new AppError('Your session has expired. Please sign in again.', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('Account no longer exists', 401);
  if (user.isVerified === false) {
    throw new AppError('Verify your email to continue.', 403, undefined, { code: 'EMAIL_NOT_VERIFIED' });
  }

  req.user = user;
  next();
});

/** Attach user when present, continue otherwise. */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(payload.sub);
    if (user) req.user = user;
  } catch (_err) {
    /* ignore invalid token for optional routes */
  }
  return next();
});

const restrictTo =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(new AppError('Authentication required', 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    return next();
  };

module.exports = { protect, optionalAuth, restrictTo, extractToken };
