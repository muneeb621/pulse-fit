'use strict';

const { Reminder } = require('../models');
const { ok, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const list = asyncHandler(async (req, res) => {
  const reminders = await Reminder.find({ user: req.user._id }).sort({ time: 1 }).lean();
  return ok(res, { items: reminders });
});

const create = asyncHandler(async (req, res) => {
  const reminder = await Reminder.create({
    user: req.user._id,
    title: req.body.title,
    type: req.body.type || 'custom',
    time: req.body.time,
    daysOfWeek: Array.isArray(req.body.daysOfWeek) ? req.body.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
    enabled: req.body.enabled !== false,
    notes: req.body.notes || '',
  });
  return created(res, { reminder });
});

const update = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
  if (!reminder) throw new AppError('Reminder not found', 404);

  ['title', 'type', 'time', 'notes'].forEach((field) => {
    if (req.body[field] !== undefined) reminder[field] = req.body[field];
  });
  if (Array.isArray(req.body.daysOfWeek)) reminder.daysOfWeek = req.body.daysOfWeek;
  if (typeof req.body.enabled === 'boolean') reminder.enabled = req.body.enabled;

  await reminder.save();
  return ok(res, { reminder });
});

const toggle = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
  if (!reminder) throw new AppError('Reminder not found', 404);
  reminder.enabled = !reminder.enabled;
  await reminder.save();
  return ok(res, { reminder });
});

const remove = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!reminder) throw new AppError('Reminder not found', 404);
  return ok(res, { message: 'Reminder deleted' });
});

module.exports = { list, create, update, toggle, remove };
