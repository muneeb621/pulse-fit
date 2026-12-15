'use strict';

const { NutritionEntry, WaterLog } = require('../models');
const { ok, created } = require('../utils/response');
const { parseDateOnly, startOfToday, toDateKey, addDays, dateRangeKeys } = require('../utils/date');
const { nutritionTargets } = require('../utils/nutrition');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const PRESETS = [
  { foodName: 'Grilled chicken breast', servingSize: '100 g', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { foodName: 'Brown rice', servingSize: '100 g cooked', calories: 112, protein: 2.6, carbs: 23, fat: 0.9 },
  { foodName: 'Whole eggs', servingSize: '2 eggs', calories: 143, protein: 13, carbs: 1, fat: 10 },
  { foodName: 'Greek yogurt', servingSize: '170 g', calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { foodName: 'Banana', servingSize: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { foodName: 'Oats', servingSize: '50 g dry', calories: 190, protein: 6.5, carbs: 33, fat: 3.5 },
  { foodName: 'Salmon fillet', servingSize: '100 g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { foodName: 'Avocado', servingSize: 'half', calories: 120, protein: 1.5, carbs: 6, fat: 11 },
  { foodName: 'Whey protein shake', servingSize: '1 scoop', calories: 120, protein: 24, carbs: 3, fat: 1.5 },
  { foodName: 'Sweet potato', servingSize: '150 g', calories: 135, protein: 2.5, carbs: 31, fat: 0.2 },
  { foodName: 'Almonds', servingSize: '30 g', calories: 174, protein: 6, carbs: 6, fat: 15 },
  { foodName: 'Protein bar', servingSize: '1 bar', calories: 200, protein: 20, carbs: 20, fat: 6 },
];

function normalizeDate(value) {
  const date = parseDateOnly(value);
  return date || startOfToday();
}

function summarize(entries) {
  return entries.reduce(
    (acc, e) => {
      acc.calories += Number(e.calories) || 0;
      acc.protein += Number(e.protein) || 0;
      acc.carbs += Number(e.carbs) || 0;
      acc.fat += Number(e.fat) || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

const getDay = asyncHandler(async (req, res) => {
  const date = normalizeDate(req.query.date);
  const [entries, water] = await Promise.all([
    NutritionEntry.find({ user: req.user._id, date }).sort({ createdAt: 1 }).lean(),
    WaterLog.findOne({ user: req.user._id, date }).lean(),
  ]);

  const meals = MEAL_TYPES.map((type) => {
    const items = entries.filter((e) => e.mealType === type);
    return {
      type,
      entries: items,
      totals: summarize(items),
    };
  });

  return ok(res, {
    date: toDateKey(date),
    entries,
    meals,
    totals: summarize(entries),
    waterMl: water ? water.ml : 0,
    targets: nutritionTargets(req.user),
  });
});

const getRange = asyncHandler(async (req, res) => {
  const to = normalizeDate(req.query.to);
  const from = parseDateOnly(req.query.from) || addDays(to, -6);
  const entries = await NutritionEntry.find({
    user: req.user._id,
    date: { $gte: from, $lt: addDays(to, 1) },
  }).lean();

  const map = new Map();
  dateRangeKeys(from, to).forEach((key) => map.set(key, { date: key, ...summarize([]) }));
  entries.forEach((e) => {
    const bucket = map.get(toDateKey(e.date));
    if (!bucket) return;
    bucket.calories += Number(e.calories) || 0;
    bucket.protein += Number(e.protein) || 0;
    bucket.carbs += Number(e.carbs) || 0;
    bucket.fat += Number(e.fat) || 0;
  });

  return ok(res, { days: [...map.values()] });
});

const create = asyncHandler(async (req, res) => {
  const entry = await NutritionEntry.create({
    user: req.user._id,
    date: normalizeDate(req.body.date),
    mealType: req.body.mealType,
    foodName: req.body.foodName,
    quantity: Number(req.body.quantity) || 1,
    servingSize: req.body.servingSize || 'serving',
    calories: Number(req.body.calories) || 0,
    protein: Number(req.body.protein) || 0,
    carbs: Number(req.body.carbs) || 0,
    fat: Number(req.body.fat) || 0,
    notes: req.body.notes || '',
  });
  return created(res, { entry });
});

const update = asyncHandler(async (req, res) => {
  const entry = await NutritionEntry.findOne({ _id: req.params.id, user: req.user._id });
  if (!entry) throw new AppError('Nutrition entry not found', 404);

  const numeric = ['quantity', 'calories', 'protein', 'carbs', 'fat'];
  numeric.forEach((field) => {
    if (req.body[field] !== undefined) entry[field] = Number(req.body[field]) || 0;
  });
  ['mealType', 'foodName', 'servingSize', 'notes'].forEach((field) => {
    if (req.body[field] !== undefined) entry[field] = req.body[field];
  });
  if (req.body.date !== undefined) entry.date = normalizeDate(req.body.date);

  await entry.save();
  return ok(res, { entry });
});

const remove = asyncHandler(async (req, res) => {
  const entry = await NutritionEntry.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!entry) throw new AppError('Nutrition entry not found', 404);
  return ok(res, { message: 'Entry deleted' });
});

const setWater = asyncHandler(async (req, res) => {
  const date = normalizeDate(req.body.date);
  const ml = Math.max(0, Math.min(15000, Number(req.body.waterMl) || 0));
  const water = await WaterLog.findOneAndUpdate(
    { user: req.user._id, date },
    { $set: { ml } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return ok(res, { waterMl: water.ml, date: toDateKey(date) });
});

const presets = asyncHandler(async (_req, res) => ok(res, { presets: PRESETS }));

module.exports = { getDay, getRange, create, update, remove, setWater, presets, MEAL_TYPES };
