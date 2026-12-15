'use strict';

const { getCoachStatus, chatWithCoach } = require('../ai/coachService');
const { ok } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const status = asyncHandler(async (req, res) => {
  const data = await getCoachStatus(req.user);
  return ok(res, data);
});

const chat = asyncHandler(async (req, res) => {
  const message = String(req.body.message || '').trim();
  const history = Array.isArray(req.body.history) ? req.body.history : [];
  const data = await chatWithCoach({ user: req.user, message, history });
  return ok(res, data);
});

module.exports = { status, chat };
