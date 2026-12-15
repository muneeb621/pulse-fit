'use strict';

const { Workout } = require('../models');
const { notify } = require('../services/notificationService');
const { ok, created, getPagination, paginationMeta } = require('../utils/response');
const { parseDateOnly, addDays } = require('../utils/date');
const { workoutVolume } = require('../services/analyticsService');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const CATEGORIES = ['strength', 'cardio', 'hiit', 'mobility', 'sports', 'other'];

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTags(tags) {
  const list = Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',') : [];
  return [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10);
}

function normalizeExercises(exercises) {
  if (!Array.isArray(exercises)) return [];
  return exercises.slice(0, 40).map((ex) => ({
    name: String(ex.name || '').trim(),
    muscleGroup: String(ex.muscleGroup || '').trim(),
    sets: Number(ex.sets) || 0,
    reps: Number(ex.reps) || 0,
    weight: Number(ex.weight) || 0,
    distanceKm: Number(ex.distanceKm) || 0,
    durationMin: Number(ex.durationMin) || 0,
    notes: String(ex.notes || '').trim(),
  }));
}

function resolvePerformedAt(value) {
  if (!value) return new Date();
  const dateOnly = parseDateOnly(value);
  if (dateOnly) return dateOnly;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function withVolume(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.volume = workoutVolume(obj);
  return obj;
}

const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12, 60);
  const { q, category, tag, favorite, from, to, sort } = req.query;

  const filter = { user: req.user._id };
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (tag) filter.tags = String(tag).toLowerCase();
  if (favorite === 'true') filter.favorite = true;
  if (q && String(q).trim().length >= 1) {
    const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ title: regex }, { notes: regex }, { tags: regex }, { 'exercises.name': regex }];
  }
  const fromDate = parseDateOnly(from);
  const toDate = parseDateOnly(to);
  if (fromDate || toDate) {
    filter.performedAt = {};
    if (fromDate) filter.performedAt.$gte = fromDate;
    if (toDate) filter.performedAt.$lt = addDays(toDate, 1);
  }

  const sortMap = {
    newest: { performedAt: -1 },
    oldest: { performedAt: 1 },
    longest: { durationMin: -1 },
    calories: { caloriesBurned: -1 },
    title: { title: 1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Workout.find(filter).sort(sortBy).skip(skip).limit(limit).lean(),
    Workout.countDocuments(filter),
  ]);

  return ok(
    res,
    { items: items.map((w) => ({ ...w, volume: workoutVolume(w) })) },
    paginationMeta(total, page, limit)
  );
});

const create = asyncHandler(async (req, res) => {
  const workout = await Workout.create({
    user: req.user._id,
    title: req.body.title,
    category: req.body.category || 'strength',
    tags: normalizeTags(req.body.tags),
    notes: req.body.notes || '',
    durationMin: Number(req.body.durationMin) || 0,
    caloriesBurned: Number(req.body.caloriesBurned) || 0,
    performedAt: resolvePerformedAt(req.body.performedAt),
    completed: req.body.completed !== false,
    favorite: Boolean(req.body.favorite),
    exercises: normalizeExercises(req.body.exercises),
  });

  if (workout.completed) {
    await notify({
      user: req.user._id,
      type: 'workout',
      title: 'Workout logged 💪',
      message: `“${workout.title}” is in the books${workout.durationMin ? ` — ${workout.durationMin} minutes` : ''}.`,
      link: '/workouts',
      meta: { workoutId: String(workout._id) },
    });
  }

  return created(res, { workout: withVolume(workout) });
});

const getOne = asyncHandler(async (req, res) => {
  const workout = await Workout.findOne({ _id: req.params.id, user: req.user._id });
  if (!workout) throw new AppError('Workout not found', 404);
  return ok(res, { workout: withVolume(workout) });
});

const update = asyncHandler(async (req, res) => {
  const workout = await Workout.findOne({ _id: req.params.id, user: req.user._id });
  if (!workout) throw new AppError('Workout not found', 404);

  const fields = ['title', 'category', 'notes', 'completed', 'favorite'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) workout[field] = req.body[field];
  });
  if (req.body.tags !== undefined) workout.tags = normalizeTags(req.body.tags);
  if (req.body.exercises !== undefined) workout.exercises = normalizeExercises(req.body.exercises);
  if (req.body.durationMin !== undefined) workout.durationMin = Number(req.body.durationMin) || 0;
  if (req.body.caloriesBurned !== undefined) workout.caloriesBurned = Number(req.body.caloriesBurned) || 0;
  if (req.body.performedAt !== undefined) workout.performedAt = resolvePerformedAt(req.body.performedAt);

  await workout.save();
  return ok(res, { workout: withVolume(workout) });
});

const toggleFavorite = asyncHandler(async (req, res) => {
  const workout = await Workout.findOne({ _id: req.params.id, user: req.user._id });
  if (!workout) throw new AppError('Workout not found', 404);
  workout.favorite = !workout.favorite;
  await workout.save();
  return ok(res, { favorite: workout.favorite });
});

const remove = asyncHandler(async (req, res) => {
  const workout = await Workout.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!workout) throw new AppError('Workout not found', 404);
  return ok(res, { message: 'Workout deleted' });
});

const meta = asyncHandler(async (req, res) => {
  const [tags, total, favorites, weekCount] = await Promise.all([
    Workout.distinct('tags', { user: req.user._id }),
    Workout.countDocuments({ user: req.user._id }),
    Workout.countDocuments({ user: req.user._id, favorite: true }),
    Workout.countDocuments({ user: req.user._id, performedAt: { $gte: addDays(new Date(), -7) } }),
  ]);
  return ok(res, { categories: CATEGORIES, tags: tags.sort(), total, favorites, weekCount });
});

module.exports = { list, create, getOne, update, toggleFavorite, remove, meta, CATEGORIES };
