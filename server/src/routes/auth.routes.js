'use strict';

const express = require('express');
const { register, login, logout, me, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimits');
const { registerRules, loginRules, changePasswordRules } = require('../validators/authValidators');

const router = express.Router();

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, me);
router.put('/password', protect, changePasswordRules, validate, changePassword);

module.exports = router;
