'use strict';

const { Goal } = require('../models');
const { notify } = require('../services/notificationService');
const { ok, created } = require('../utils/response');
const { parseDateOnly } = require('../utils/date');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const list = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status && ['active', 'completed', 'archived'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const goals = await Goal.find(filter).sort({ status: 1, deadline: 1, createdAt: -1 });
  return ok(res, { items: goals.map((goal) => goal.toJSON()) });
});

const create = asyncHandler(async (req, res) => {
  const goal = await Goal.create({
    user: req.user._id,
    title: req.body.title,
    type: req.body.type || 'custom',
    startValue: req.body.startValue !== undefined ? Number(req.body.startValue) : 0,
    currentValue: req.body.currentValue !== undefined ? Number(req.body.currentValue) : 0,
    targetValue: Number(req.body.targetValue),
    unit: req.body.unit || '',
    deadline: parseDateOnly(req.body.deadline) || undefined,
    notes: req.body.notes || '',
  });

  if (goal.isReached && goal.status === 'active') {
    goal.status = 'completed';
    await goal.save();
    await notify({
      user: req.user._id,
      type: 'goal',
      title: 'Goal achieved 🏆',
      message: `You reached “${goal.title}”. Outstanding work!`,
      link: '/goals',
    });
  }

  return created(res, { goal });
});

const update = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw new AppError('Goal not found', 404);

  ['title', 'type', 'unit', 'notes'].forEach((field) => {
    if (req.body[field] !== undefined) goal[field] = req.body[field];
  });
  ['startValue', 'currentValue', 'targetValue'].forEach((field) => {
    if (req.body[field] !== undefined) goal[field] = Number(req.body[field]);
  });
  if (req.body.deadline !== undefined) goal.deadline = parseDateOnly(req.body.deadline) || undefined;
  if (req.body.status !== undefined) goal.status = req.body.status;

  const wasActive = goal.status === 'active';
  if (goal.isReached && goal.status === 'active') {
    goal.status = 'completed';
  }

  await goal.save();

  if (wasActive && goal.status === 'completed') {
    await notify({
      user: req.user._id,
      type: 'goal',
      title: 'Goal achieved 🏆',
      message: `You reached “${goal.title}”. Outstanding work!`,
      link: '/goals',
    });
  }

  return ok(res, { goal });
});

const setStatus = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw new AppError('Goal not found', 404);
  const { status } = req.body;
  if (!['active', 'completed', 'archived'].includes(status)) {
    throw new AppError('Invalid goal status', 400);
  }
  const wasActive = goal.status === 'active';
  goal.status = status;
  await goal.save();

  if (wasActive && status === 'completed') {
    await notify({
      user: req.user._id,
      type: 'goal',
      title: 'Goal achieved 🏆',
      message: `You completed “${goal.title}”. Outstanding work!`,
      link: '/goals',
    });
  }

  return ok(res, { goal });
});

const remove = asyncHandler(async (req, res) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) throw new AppError('Goal not found', 404);
  return ok(res, { message: 'Goal deleted' });
});

module.exports = { list, create, update, setStatus, remove };
