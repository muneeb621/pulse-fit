'use strict';

const express = require('express');
const {
  getMe,
  updateMe,
  updatePreferences,
  updatePrivacy,
  uploadAvatar,
  getPublicProfile,
  follow,
  unfollow,
  searchUsers,
  suggestedUsers,
  exportData,
  deleteAccount,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadAvatar: uploadMiddleware } = require('../middleware/upload');
const { mongoId } = require('../validators/common');
const { updateMeRules, preferencesRules, privacyRules, deleteAccountRules } = require('../validators/userValidators');
const { writeLimiter } = require('../middleware/rateLimits');

const router = express.Router();

router.use(protect);

router.get('/me', getMe);
router.put('/me', writeLimiter, updateMeRules, validate, updateMe);
router.put('/me/preferences', writeLimiter, preferencesRules, validate, updatePreferences);
router.put('/me/privacy', writeLimiter, privacyRules, validate, updatePrivacy);
router.post('/me/avatar', writeLimiter, uploadMiddleware, uploadAvatar);
router.get('/me/export', exportData);
router.delete('/me', deleteAccountRules, validate, deleteAccount);

router.get('/search', searchUsers);
router.get('/suggested', suggestedUsers);
router.get('/:id/public', mongoId(), validate, getPublicProfile);
router.post('/:id/follow', mongoId(), validate, follow);
router.delete('/:id/follow', mongoId(), validate, unfollow);

module.exports = router;
