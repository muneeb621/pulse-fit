'use strict';

const { body } = require('express-validator');
const { isDateish } = require('./common');

const TYPES = ['weight', 'strength', 'endurance', 'nutrition', 'habit', 'custom'];

const createRules = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Give your goal a title.'),
  body('type').optional().isIn(TYPES),
  body('startValue').optional().isFloat(),
  body('currentValue').optional().isFloat(),
  body('targetValue').isFloat().withMessage('Enter a target value.'),
  body('unit').optional().isLength({ max: 20 }),
  body('deadline').optional({ nullable: true }).custom(isDateish).withMessage('Enter a valid date.'),
  body('notes').optional().isLength({ max: 500 }),
];

const updateRules = [
  body('title').optional().trim().isLength({ min: 2, max: 120 }),
  body('type').optional().isIn(TYPES),
  body('startValue').optional().isFloat(),
  body('currentValue').optional().isFloat(),
  body('targetValue').optional().isFloat(),
  body('deadline').optional({ nullable: true }).custom(isDateish).withMessage('Enter a valid date.'),
  body('status').optional().isIn(['active', 'completed', 'archived']),
  body('notes').optional().isLength({ max: 500 }),
];

const statusRules = [body('status').isIn(['active', 'completed', 'archived']).withMessage('Invalid status.')];

module.exports = { createRules, updateRules, statusRules, TYPES };
