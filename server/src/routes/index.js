'use strict';

const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/workouts', require('./workout.routes'));
router.use('/nutrition', require('./nutrition.routes'));
router.use('/progress', require('./progress.routes'));
router.use('/goals', require('./goal.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/reminders', require('./reminder.routes'));
router.use('/feedback', require('./feedback.routes'));
router.use('/community', require('./community.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/ai', require('./ai.routes'));
router.use('/', require('./insight.routes'));

module.exports = router;
