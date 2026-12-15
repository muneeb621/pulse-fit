'use strict';

const { Workout, NutritionEntry, Progress } = require('../models');
const { ok } = require('../utils/response');
const { toDateKey, parseDateOnly, addDays, startOfToday } = require('../utils/date');
const { toCsv } = require('../utils/csv');
const { workoutVolume } = require('../services/analyticsService');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

function resolveReportRange(query) {
  const to = parseDateOnly(query.to) || startOfToday();
  const days = Math.min(365, Math.max(1, parseInt(query.range, 10) || 30));
  const from = parseDateOnly(query.from) || addDays(to, -(days - 1));
  return { from, to, toExclusive: addDays(to, 1) };
}

const summary = asyncHandler(async (req, res) => {
  const { from, to, toExclusive } = resolveReportRange(req.query);

  const [workouts, nutrition, progress] = await Promise.all([
    Workout.find({ user: req.user._id, performedAt: { $gte: from, $lt: toExclusive } }).sort({ performedAt: 1 }).lean(),
    NutritionEntry.find({ user: req.user._id, date: { $gte: from, $lt: toExclusive } }).sort({ date: 1 }).lean(),
    Progress.find({ user: req.user._id, date: { $gte: from, $lt: toExclusive } }).sort({ date: 1 }).lean(),
  ]);

  const workoutTotals = workouts.reduce(
    (acc, w) => {
      acc.sessions += 1;
      acc.minutes += Number(w.durationMin) || 0;
      acc.calories += Number(w.caloriesBurned) || 0;
      acc.volume += workoutVolume(w);
      return acc;
    },
    { sessions: 0, minutes: 0, calories: 0, volume: 0 }
  );

  const nutritionTotals = nutrition.reduce(
    (acc, e) => {
      acc.entries += 1;
      acc.calories += Number(e.calories) || 0;
      acc.protein += Number(e.protein) || 0;
      acc.carbs += Number(e.carbs) || 0;
      acc.fat += Number(e.fat) || 0;
      return acc;
    },
    { entries: 0, calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const weights = progress.filter((p) => p.weightKg).map((p) => ({ date: toDateKey(p.date), weightKg: p.weightKg }));

  return ok(res, {
    range: { from: toDateKey(from), to: toDateKey(to) },
    workoutTotals: {
      ...workoutTotals,
      volume: Math.round(workoutTotals.volume),
      avgSessionMin: workoutTotals.sessions ? Math.round(workoutTotals.minutes / workoutTotals.sessions) : 0,
    },
    nutritionTotals: {
      ...nutritionTotals,
      calories: Math.round(nutritionTotals.calories),
      protein: Math.round(nutritionTotals.protein),
      carbs: Math.round(nutritionTotals.carbs),
      fat: Math.round(nutritionTotals.fat),
    },
    progress: {
      records: progress.length,
      startWeight: weights.length ? weights[0].weightKg : null,
      endWeight: weights.length ? weights[weights.length - 1].weightKg : null,
      change:
        weights.length > 1
          ? Math.round((weights[weights.length - 1].weightKg - weights[0].weightKg) * 10) / 10
          : 0,
      series: weights,
    },
    workouts: workouts.map((w) => ({
      date: toDateKey(w.performedAt),
      title: w.title,
      category: w.category,
      durationMin: w.durationMin,
      caloriesBurned: w.caloriesBurned,
      exercises: (w.exercises || []).length,
      volume: Math.round(workoutVolume(w)),
    })),
  });
});

const exportCsv = asyncHandler(async (req, res) => {
  const type = ['workouts', 'nutrition', 'progress'].includes(req.query.type) ? req.query.type : 'workouts';
  const { from, to, toExclusive } = resolveReportRange(req.query);
  const stamp = `${toDateKey(from)}_${toDateKey(to)}`;

  let rows;
  let columns;
  let filename;

  if (type === 'nutrition') {
    const entries = await NutritionEntry.find({
      user: req.user._id,
      date: { $gte: from, $lt: toExclusive },
    })
      .sort({ date: 1, mealType: 1 })
      .lean();
    rows = entries.map((e) => ({
      date: toDateKey(e.date),
      meal: e.mealType,
      food: e.foodName,
      quantity: e.quantity,
      serving: e.servingSize,
      calories: e.calories,
      protein: e.protein,
      carbs: e.carbs,
      fat: e.fat,
    }));
    columns = [
      { key: 'date', label: 'Date' },
      { key: 'meal', label: 'Meal' },
      { key: 'food', label: 'Food' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'serving', label: 'Serving' },
      { key: 'calories', label: 'Calories' },
      { key: 'protein', label: 'Protein (g)' },
      { key: 'carbs', label: 'Carbs (g)' },
      { key: 'fat', label: 'Fat (g)' },
    ];
    filename = `pulsefit-nutrition-${stamp}.csv`;
  } else if (type === 'progress') {
    const records = await Progress.find({
      user: req.user._id,
      date: { $gte: from, $lt: toExclusive },
    })
      .sort({ date: 1 })
      .lean();
    rows = records.map((r) => ({
      date: toDateKey(r.date),
      weightKg: r.weightKg,
      bodyFat: r.bodyFatPct,
      restingHr: r.restingHeartRate,
      chest: r.measurements?.chest,
      waist: r.measurements?.waist,
      hips: r.measurements?.hips,
      arms: r.measurements?.arms,
      thighs: r.measurements?.thighs,
      notes: r.notes,
    }));
    columns = [
      { key: 'date', label: 'Date' },
      { key: 'weightKg', label: 'Weight (kg)' },
      { key: 'bodyFat', label: 'Body fat (%)' },
      { key: 'restingHr', label: 'Resting HR' },
      { key: 'chest', label: 'Chest (cm)' },
      { key: 'waist', label: 'Waist (cm)' },
      { key: 'hips', label: 'Hips (cm)' },
      { key: 'arms', label: 'Arms (cm)' },
      { key: 'thighs', label: 'Thighs (cm)' },
      { key: 'notes', label: 'Notes' },
    ];
    filename = `pulsefit-progress-${stamp}.csv`;
  } else {
    const workouts = await Workout.find({
      user: req.user._id,
      performedAt: { $gte: from, $lt: toExclusive },
    })
      .sort({ performedAt: 1 })
      .lean();
    rows = workouts.map((w) => ({
      date: toDateKey(w.performedAt),
      title: w.title,
      category: w.category,
      duration: w.durationMin,
      calories: w.caloriesBurned,
      exercises: (w.exercises || []).length,
      volume: Math.round(workoutVolume(w)),
      tags: (w.tags || []).join(' | '),
      notes: w.notes,
    }));
    columns = [
      { key: 'date', label: 'Date' },
      { key: 'title', label: 'Workout' },
      { key: 'category', label: 'Category' },
      { key: 'duration', label: 'Duration (min)' },
      { key: 'calories', label: 'Calories burned' },
      { key: 'exercises', label: 'Exercises' },
      { key: 'volume', label: 'Volume (kg)' },
      { key: 'tags', label: 'Tags' },
      { key: 'notes', label: 'Notes' },
    ];
    filename = `pulsefit-workouts-${stamp}.csv`;
  }

  const csv = toCsv(rows, columns);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(csv);
});

module.exports = { summary, exportCsv };
