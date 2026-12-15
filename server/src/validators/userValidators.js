'use strict';

const { body } = require('express-validator');
const { isDateish } = require('./common');

const updateMeRules = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters.'),
  body('username')
    .optional()
    .trim()
    .toLowerCase()
    .isLength({ min: 3, max: 24 })
    .withMessage('Username must be 3–24 characters.')
    .matches(/^[a-z0-9_.]+$/)
    .withMessage('Username may only contain letters, numbers, dots and underscores.'),
  body('email').optional().trim().toLowerCase().isEmail().withMessage('Enter a valid email address.'),
  body('bio').optional().isLength({ max: 300 }).withMessage('Bio must be under 300 characters.'),
  body('heightCm').optional({ nullable: true }).isFloat({ min: 50, max: 260 }).withMessage('Height must be 50–260 cm.'),
  body('weightKg').optional({ nullable: true }).isFloat({ min: 20, max: 400 }).withMessage('Weight must be 20–400 kg.'),
  body('gender').optional().isIn(['male', 'female', 'other', 'prefer_not_to_say']),
  body('fitnessGoal')
    .optional()
    .isIn(['lose_weight', 'build_muscle', 'improve_endurance', 'stay_active', 'general_fitness']),
  body('activityLevel').optional().isIn(['sedentary', 'light', 'moderate', 'active', 'athlete']),
  body('dateOfBirth').optional({ nullable: true }).custom(isDateish).withMessage('Enter a valid date.'),
  body('avatar').optional().isString().isLength({ max: 500 }),
];

const preferencesRules = [
  body('units').optional().isIn(['metric', 'imperial']),
  body('theme').optional().isIn(['dark', 'light', 'system']),
  body('notifications').optional().isObject(),
];

const privacyRules = [
  body('profilePublic').optional().isBoolean().toBoolean(),
  body('shareProgress').optional().isBoolean().toBoolean(),
];

const deleteAccountRules = [body('password').notEmpty().withMessage('Enter your password to confirm.')];

module.exports = { updateMeRules, preferencesRules, privacyRules, deleteAccountRules };
