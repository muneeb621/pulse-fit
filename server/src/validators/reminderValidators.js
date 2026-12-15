'use strict';

const { body } = require('express-validator');

const TYPES = ['workout', 'meal', 'water', 'goal', 'custom'];

const createRules = [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Give your reminder a title.'),
  body('type').optional().isIn(TYPES),
  body('time').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Time must be HH:mm.'),
  body('daysOfWeek').optional().isArray({ max: 7 }),
  body('daysOfWeek.*').isInt({ min: 0, max: 6 }),
  body('notes').optional().isLength({ max: 200 }),
];

const updateRules = [
  body('title').optional().trim().isLength({ min: 1, max: 100 }),
  body('type').optional().isIn(TYPES),
  body('time').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Time must be HH:mm.'),
  body('daysOfWeek').optional().isArray({ max: 7 }),
  body('daysOfWeek.*').isInt({ min: 0, max: 6 }),
  body('enabled').optional().isBoolean().toBoolean(),
];

module.exports = { createRules, updateRules, TYPES };
