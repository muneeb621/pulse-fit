'use strict';

const { body } = require('express-validator');

const CATEGORIES = ['bug', 'feature', 'general', 'support', 'account'];

const createRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name.'),
  body('email').trim().isEmail().withMessage('Enter a valid email.').normalizeEmail(),
  body('category').optional().isIn(CATEGORIES),
  body('subject').trim().isLength({ min: 3, max: 140 }).withMessage('Add a subject (3–140 chars).'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10–3000 characters.'),
];

const replyRules = [body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Write a reply.')];

module.exports = { createRules, replyRules, CATEGORIES };
