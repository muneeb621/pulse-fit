'use strict';

const { getDashboard } = require('../services/analyticsService');
const { ok } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const dashboard = asyncHandler(async (req, res) => {
  const data = await getDashboard(req.user);
  return ok(res, { ...data, user: req.user.toPublicJSON() });
});

module.exports = { dashboard };
