'use strict';

const { Progress, User } = require('../models');
const { ok, created } = require('../utils/response');
const { parseDateOnly, addDays, startOfToday } = require('../utils/date');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const MEASUREMENT_KEYS = ['chest', 'waist', 'hips', 'arms', 'thighs', 'shoulders', 'neck'];

function normalizeMeasurements(input = {}) {
  const out = {};
  MEASUREMENT_KEYS.forEach((key) => {
    if (input[key] !== undefined && input[key] !== null && input[key] !== '') {
      out[key] = Number(input[key]);
    }
  });
  return out;
}

function normalizePerformance(input) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((p) => p && p.label && p.value !== undefined && p.value !== '')
    .slice(0, 10)
    .map((p) => ({
      label: String(p.label).trim(),
      value: Number(p.value),
      unit: String(p.unit || '').trim() || 'kg',
    }));
}

const list = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  const from = parseDateOnly(req.query.from);
  const to = parseDateOnly(req.query.to);
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lt = addDays(to, 1);
  }
  const records = await Progress.find(filter).sort({ date: -1 }).limit(180).lean();
  return ok(res, { items: records });
});

const latest = asyncHandler(async (req, res) => {
  const record = await Progress.findOne({ user: req.user._id }).sort({ date: -1 }).lean();
  return ok(res, { record });
});

const create = asyncHandler(async (req, res) => {
  const date = parseDateOnly(req.body.date) || startOfToday();
  const record = await Progress.create({
    user: req.user._id,
    date,
    weightKg: req.body.weightKg !== undefined && req.body.weightKg !== '' ? Number(req.body.weightKg) : undefined,
    bodyFatPct: req.body.bodyFatPct !== undefined && req.body.bodyFatPct !== '' ? Number(req.body.bodyFatPct) : undefined,
    restingHeartRate:
      req.body.restingHeartRate !== undefined && req.body.restingHeartRate !== ''
        ? Number(req.body.restingHeartRate)
        : undefined,
    measurements: normalizeMeasurements(req.body.measurements),
    performance: normalizePerformance(req.body.performance),
    mood: req.body.mood || 'good',
    notes: req.body.notes || '',
  });

  if (record.weightKg) {
    await User.updateOne({ _id: req.user._id }, { $set: { weightKg: record.weightKg } });
  }

  return created(res, { record });
});

const update = asyncHandler(async (req, res) => {
  const record = await Progress.findOne({ _id: req.params.id, user: req.user._id });
  if (!record) throw new AppError('Progress record not found', 404);

  if (req.body.date !== undefined) record.date = parseDateOnly(req.body.date) || record.date;
  ['weightKg', 'bodyFatPct', 'restingHeartRate'].forEach((field) => {
    if (req.body[field] === null || req.body[field] === '') record[field] = undefined;
    else if (req.body[field] !== undefined) record[field] = Number(req.body[field]);
  });
  if (req.body.measurements !== undefined) record.measurements = normalizeMeasurements(req.body.measurements);
  if (req.body.performance !== undefined) record.performance = normalizePerformance(req.body.performance);
  if (req.body.mood !== undefined) record.mood = req.body.mood;
  if (req.body.notes !== undefined) record.notes = req.body.notes;

  await record.save();
  return ok(res, { record });
});

const remove = asyncHandler(async (req, res) => {
  const record = await Progress.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!record) throw new AppError('Progress record not found', 404);
  return ok(res, { message: 'Progress record deleted' });
});

module.exports = { list, latest, create, update, remove, MEASUREMENT_KEYS };
