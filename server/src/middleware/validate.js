'use strict';

const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/** Collect express-validator errors into a 400 response. */
function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new AppError('Please check the highlighted fields.', 400, errors));
}

module.exports = validate;
