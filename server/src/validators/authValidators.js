'use strict';

const { body } = require('express-validator');

const PASSWORD_MESSAGE = 'Password must be 8–72 characters.';
const PASSWORD_RULES = (field) => [
  body(field)
    .isLength({ min: 8, max: 72 })
    .withMessage(PASSWORD_MESSAGE)
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter.')
    .matches(/\d/)
    .withMessage('Password must include at least one number.'),
];

const codeRules = [
  body('code')
    .trim()
    .isLength({ min: 6, max: 6 })
    .withMessage('Enter the 6-digit code.')
    .isNumeric()
    .withMessage('Enter the 6-digit code.'),
];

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
  ...PASSWORD_RULES('password'),
  body('acceptTerms').custom((value) => value === true || value === 'true').withMessage('You must accept the terms.'),
];

const loginRules = [
  body('identifier').trim().notEmpty().withMessage('Enter your email or username.'),
  body('password').notEmpty().withMessage('Enter your password.'),
];

const verifyEmailRules = [
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address.'),
  ...codeRules,
];

const resendOtpRules = [
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address.'),
  body('purpose')
    .optional()
    .isIn(['verify_email', 'reset_password'])
    .withMessage('Invalid verification purpose.'),
];

const forgotPasswordRules = [body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address.')];

const resetPasswordRules = [
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address.'),
  ...codeRules,
  ...PASSWORD_RULES('newPassword'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Enter your current password.'),
  ...PASSWORD_RULES('newPassword'),
];

module.exports = {
  registerRules,
  loginRules,
  verifyEmailRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
  changePasswordRules,
};
