'use strict';

const { body } = require('express-validator');
const { isDateish } = require('./common');

const createRules = [
  body('date').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('weightKg').optional({ values: 'falsy' }).isFloat({ min: 20, max: 400 }).withMessage('Weight must be 20–400 kg.'),
  body('bodyFatPct').optional({ values: 'falsy' }).isFloat({ min: 0, max: 70 }),
  body('restingHeartRate').optional({ values: 'falsy' }).isFloat({ min: 25, max: 220 }),
  body('measurements').optional().isObject(),
  body('performance').optional().isArray({ max: 10 }),
  body('mood').optional().isIn(['great', 'good', 'okay', 'tired', 'stressed']),
  body('notes').optional().isLength({ max: 1000 }),
];

const updateRules = [
  body('date').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('weightKg').optional({ values: 'null' }).isFloat({ min: 20, max: 400 }),
  body('bodyFatPct').optional({ values: 'null' }).isFloat({ min: 0, max: 70 }),
  body('restingHeartRate').optional({ values: 'null' }).isFloat({ min: 25, max: 220 }),
  body('measurements').optional().isObject(),
  body('performance').optional().isArray({ max: 10 }),
  body('notes').optional().isLength({ max: 1000 }),
];

module.exports = { createRules, updateRules };
