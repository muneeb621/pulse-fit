'use strict';

const { body } = require('express-validator');
const { isDateish } = require('./common');

const CATEGORIES = ['strength', 'cardio', 'hiit', 'mobility', 'sports', 'other'];

const createRules = [
  body('title').trim().isLength({ min: 1, max: 120 }).withMessage('Give your workout a title (max 120 chars).'),
  body('category').optional().isIn(CATEGORIES).withMessage('Choose a valid category.'),
  body('tags').optional(),
  body('notes').optional().isLength({ max: 2000 }),
  body('durationMin').optional().isInt({ min: 0, max: 1440 }).withMessage('Duration must be 0–1440 minutes.'),
  body('caloriesBurned').optional().isInt({ min: 0, max: 10000 }),
  body('performedAt').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('exercises').optional().isArray({ max: 40 }).withMessage('Maximum 40 exercises.'),
  body('exercises.*.name').trim().notEmpty().withMessage('Each exercise needs a name.'),
  body('exercises.*.sets').optional().isInt({ min: 0, max: 100 }),
  body('exercises.*.reps').optional().isInt({ min: 0, max: 1000 }),
  body('exercises.*.weight').optional().isFloat({ min: 0, max: 2000 }),
];

const updateRules = [
  body('title').optional().trim().isLength({ min: 1, max: 120 }),
  body('category').optional().isIn(CATEGORIES),
  body('notes').optional().isLength({ max: 2000 }),
  body('durationMin').optional().isInt({ min: 0, max: 1440 }),
  body('caloriesBurned').optional().isInt({ min: 0, max: 10000 }),
  body('performedAt').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('exercises').optional().isArray({ max: 40 }),
  body('exercises.*.name').trim().notEmpty().withMessage('Each exercise needs a name.'),
  body('exercises.*.sets').optional().isInt({ min: 0, max: 100 }),
  body('exercises.*.reps').optional().isInt({ min: 0, max: 1000 }),
  body('exercises.*.weight').optional().isFloat({ min: 0, max: 2000 }),
];

module.exports = { createRules, updateRules, CATEGORIES };
