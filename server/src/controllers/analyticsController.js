'use strict';

const { getWorkoutAnalytics, getNutritionAnalytics, getProgressAnalytics } = require('../services/analyticsService');
const { ok } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const workouts = asyncHandler(async (req, res) => {
  const data = await getWorkoutAnalytics(req.user._id, req.query);
  return ok(res, data);
});

const nutrition = asyncHandler(async (req, res) => {
  const data = await getNutritionAnalytics(req.user._id, req.query);
  return ok(res, data);
});

const progress = asyncHandler(async (req, res) => {
  const data = await getProgressAnalytics(req.user._id, req.query);
  return ok(res, data);
});

module.exports = { workouts, nutrition, progress };
