'use strict';

const { body } = require('express-validator');

const registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters.'),
  body('username')
    .trim()
    .toLowerCase()
    .isLength({ min: 3, max: 24 })
    .withMessage('Username must be 3–24 characters.')
    .matches(/^[a-z0-9_.]+$/)
    .withMessage('Username may only contain letters, numbers, dots and underscores.'),
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8–72 characters.')
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter.')
    .matches(/\d/)
    .withMessage('Password must include at least one number.'),
  body('acceptTerms').custom((value) => value === true || value === 'true').withMessage('You must accept the terms.'),
];

const loginRules = [
  body('identifier').trim().notEmpty().withMessage('Enter your email or username.'),
  body('password').notEmpty().withMessage('Enter your password.'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Enter your current password.'),
  body('newPassword')
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be 8–72 characters.')
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter.')
    .matches(/\d/)
    .withMessage('Password must include at least one number.'),
];

module.exports = { registerRules, loginRules, changePasswordRules };
