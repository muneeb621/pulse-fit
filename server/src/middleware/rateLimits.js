'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config/env');

const skip = () => config.isTest;

const standardOptions = {
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { success: false, message: 'Too many requests. Please slow down and try again shortly.' },
};

/** Broad API limiter. */
const apiLimiter = rateLimit({
  ...standardOptions,
  windowMs: 15 * 60 * 1000,
  max: 600,
});

/** Strict limiter for credential endpoints. */
const authLimiter = rateLimit({
  ...standardOptions,
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, message: 'Too many authentication attempts. Try again in 15 minutes.' },
});

/** Writes (create/update) limiter. */
const writeLimiter = rateLimit({
  ...standardOptions,
  windowMs: 60 * 1000,
  max: 120,
});

/** AI Coach chat limiter — protects provider quotas and keeps replies snappy. */
const aiLimiter = rateLimit({
  ...standardOptions,
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: 'You are sending messages quickly. Give your coach a moment and try again shortly.' },
});

module.exports = { apiLimiter, authLimiter, writeLimiter, aiLimiter };
