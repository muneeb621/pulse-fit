'use strict';

const express = require('express');
const { workouts, nutrition, progress } = require('../controllers/analyticsController');
const { dashboard } = require('../controllers/dashboardController');
const { search } = require('../controllers/searchController');
const { summary, exportCsv } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', protect, dashboard);
router.get('/analytics/workouts', protect, workouts);
router.get('/analytics/nutrition', protect, nutrition);
router.get('/analytics/progress', protect, progress);
router.get('/search', protect, search);
router.get('/reports/summary', protect, summary);
router.get('/reports/export', protect, exportCsv);

module.exports = router;
