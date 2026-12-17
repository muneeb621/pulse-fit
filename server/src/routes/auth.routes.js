'use strict';

const express = require('express');
const {
  register,
  login,
  verifyEmail,
  resendOtp,
  forgotPassword,
  resetPassword,
  logout,
  me,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, otpLimiter } = require('../middleware/rateLimits');
const {
  registerRules,
  loginRules,
  verifyEmailRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
  changePasswordRules,
} = require('../validators/authValidators');

const router = express.Router();

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/verify-email', otpLimiter, verifyEmailRules, validate, verifyEmail);
router.post('/resend-otp', otpLimiter, resendOtpRules, validate, resendOtp);
router.post('/forgot-password', otpLimiter, forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password', otpLimiter, resetPasswordRules, validate, resetPassword);
router.post('/logout', logout);
router.get('/me', protect, me);
router.put('/password', protect, changePasswordRules, validate, changePassword);

module.exports = router;
