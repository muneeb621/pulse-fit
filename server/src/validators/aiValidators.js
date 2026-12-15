'use strict';

const { body } = require('express-validator');

const chatRules = [
  body('message')
    .exists({ checkFalsy: true })
    .withMessage('Message is required')
    .bail()
    .isString()
    .withMessage('Message must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 1000 })
    .withMessage('Message must be between 2 and 1,000 characters'),
  body('history')
    .optional()
    .isArray({ max: 12 })
    .withMessage('History must be an array of up to 12 messages'),
];

module.exports = { chatRules };
