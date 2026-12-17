'use strict';

class AppError extends Error {
  /**
   * @param {string} message  Safe, user-facing message.
   * @param {number} [statusCode=500]
   * @param {Array<{field?: string, message: string}>} [errors]
   * @param {{ code?: string, retryAfterSec?: number, data?: object }} [options]
   */
  constructor(message, statusCode = 500, errors = undefined, options = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    if (options && typeof options === 'object') {
      if (options.code) this.code = options.code;
      if (options.retryAfterSec) this.retryAfterSec = options.retryAfterSec;
      if (options.data) this.data = options.data;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
