'use strict';

const express = require('express');
const { status, chat } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimits');
const validate = require('../middleware/validate');
const { chatRules } = require('../validators/aiValidators');

const router = express.Router();
router.use(protect);

router.get('/status', status);
router.post('/chat', aiLimiter, chatRules, validate, chat);

module.exports = router;
