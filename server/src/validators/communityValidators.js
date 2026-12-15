'use strict';

const { body } = require('express-validator');

const createRules = [
  body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Title must be 3–140 characters.'),
  body('body').trim().isLength({ min: 3, max: 5000 }).withMessage('Post must be 3–5000 characters.'),
  body('tags').optional().isArray({ max: 6 }),
];

const replyRules = [body('body').trim().isLength({ min: 1, max: 1500 }).withMessage('Write a reply.')];

module.exports = { createRules, replyRules };
