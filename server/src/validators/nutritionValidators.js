'use strict';

const { body } = require('express-validator');
const { isDateish } = require('./common');

const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

const createRules = [
  body('date').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('mealType').isIn(MEALS).withMessage('Choose a meal type.'),
  body('foodName').trim().isLength({ min: 1, max: 120 }).withMessage('Enter a food name.'),
  body('quantity').optional().isFloat({ min: 0.01, max: 1000 }),
  body('servingSize').optional().isLength({ max: 40 }),
  body('calories').optional().isFloat({ min: 0, max: 10000 }),
  body('protein').optional().isFloat({ min: 0, max: 1000 }),
  body('carbs').optional().isFloat({ min: 0, max: 1000 }),
  body('fat').optional().isFloat({ min: 0, max: 1000 }),
  body('notes').optional().isLength({ max: 300 }),
];

const updateRules = [
  body('date').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('mealType').optional().isIn(MEALS),
  body('foodName').optional().trim().isLength({ min: 1, max: 120 }),
  body('quantity').optional().isFloat({ min: 0.01, max: 1000 }),
  body('calories').optional().isFloat({ min: 0, max: 10000 }),
  body('protein').optional().isFloat({ min: 0, max: 1000 }),
  body('carbs').optional().isFloat({ min: 0, max: 1000 }),
  body('fat').optional().isFloat({ min: 0, max: 1000 }),
];

const waterRules = [
  body('date').optional().custom(isDateish).withMessage('Enter a valid date.'),
  body('waterMl').isFloat({ min: 0, max: 15000 }).withMessage('Water must be 0–15000 ml.'),
];

module.exports = { createRules, updateRules, waterRules, MEALS };
