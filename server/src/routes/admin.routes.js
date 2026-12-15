'use strict';

const express = require('express');
const { stats } = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, restrictTo('admin'), stats);

module.exports = router;
