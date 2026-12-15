'use strict';

const express = require('express');
const { create, mine, adminList, updateStatus, reply } = require('../controllers/feedbackController');
const { protect, optionalAuth, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { mongoId } = require('../validators/common');
const { createRules, replyRules } = require('../validators/feedbackValidators');
const { authLimiter } = require('../middleware/rateLimits');

const router = express.Router();

router.post('/', optionalAuth, authLimiter, createRules, validate, create);
router.get('/mine', protect, mine);
router.get('/', protect, restrictTo('admin'), adminList);
router.patch('/:id/status', protect, restrictTo('admin'), mongoId(), validate, updateStatus);
router.post('/:id/replies', protect, restrictTo('admin'), mongoId(), replyRules, validate, reply);

module.exports = router;
