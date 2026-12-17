'use strict';

const mongoose = require('mongoose');
const logger = require('../config/logger');
const config = require('../config/env');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors = err.errors;

  if (err.name === 'ValidationError' && err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Please check the highlighted fields.';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier provided.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'value';
    message = `That ${field} is already in use.`;
    errors = [{ field, message }];
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid session token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload is too large.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Image is too large. Maximum size is 2 MB.';
  } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    message = 'Unexpected file field.';
  }

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} → ${message}`, { stack: err.stack });
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (err.code && typeof err.code === 'string') body.code = err.code;
  if (err.data) body.data = err.data;
  if (err.retryAfterSec) {
    body.retryAfterSec = err.retryAfterSec;
    res.set('Retry-After', String(err.retryAfterSec));
  }
  if (!config.isProd && statusCode >= 500) body.stack = err.stack;

  res.status(statusCode).json(body);
}

module.exports = errorHandler;
