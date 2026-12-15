'use strict';

const mongoose = require('mongoose');
const { Workout, NutritionEntry, WaterLog, Progress, Goal, Notification, Reminder } = require('../models');
const {
  toDateKey,
  startOfToday,
  addDays,
  startOfWeek,
  dateRangeKeys,
  resolveRange,
} = require('../utils/date');
const { nutritionTargets } = require('../utils/nutrition');

function toObjectId(id) {
  return id instanceof mongoose.Types.ObjectId ? id : new mongoose.Types.ObjectId(String(id));
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function shortLabel(dateKey) {
  const d = new Date(`${dateKey}T00:00:00.000Z`);
  return `${DAY_LABELS[d.getUTCDay()]} ${d.getUTCDate()}`;
}

function endOfRange(to) {
  return addDays(to, 1); // exclusive upper bound
}

function workoutVolume(workout) {
  if (!workout.exercises || !workout.exercises.length) return 0;
  return workout.exercises.reduce(
    (sum, e) => sum + (Number(e.sets) || 0) * (Number(e.reps) || 0) * (Number(e.weight) || 0),
    0
  );
}

async function computeStreak(userId) {
  const rows = await Workout.aggregate([
    {
      $match: {
        user: toObjectId(userId),
        performedAt: { $gte: addDays(startOfToday(), -180) },
      },
    },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$performedAt' } } } },
    { $sort: { _id: -1 } },
  ]);

  const days = new Set(rows.map((r) => r._id));
  let cursor = startOfToday();
  if (!days.has(toDateKey(cursor))) cursor = addDays(cursor, -1);

  let streak = 0;
  while (days.has(toDateKey(cursor)) && streak < 366) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

async function getDashboard(user) {
  const userId = toObjectId(user._id);
  const today = startOfToday();
  const todayKey = toDateKey(today);
  const weekStart = startOfWeek();
  const last7From = addDays(today, -6);

  const [todayEntries, water, weekWorkouts, todayWorkouts, recentWorkouts, recentMeals, latestProgress, recentProgress, goals, notifications, unreadCount, reminders, streak] =
    await Promise.all([
      NutritionEntry.find({ user: userId, date: today }).lean(),
      WaterLog.findOne({ user: userId, date: today }).lean(),
      Workout.find({ user: userId, performedAt: { $gte: weekStart } }).lean(),
      Workout.find({ user: userId, performedAt: { $gte: today } }).lean(),
      Workout.find({ user: userId }).sort({ performedAt: -1 }).limit(5).lean(),
      NutritionEntry.find({ user: userId }).sort({ date: -1, createdAt: -1 }).limit(8).lean(),
      Progress.findOne({ user: userId }).sort({ date: -1 }).lean(),
      Progress.find({ user: userId, date: { $gte: addDays(today, -30) } }).sort({ date: 1 }).lean(),
      Goal.find({ user: userId, status: 'active' }).sort({ deadline: 1, createdAt: -1 }).limit(4),
      Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(6).lean(),
      Notification.countDocuments({ user: userId, read: false }),
      Reminder.find({ user: userId, enabled: true }).lean(),
      computeStreak(userId),
    ]);

  const totals = todayEntries.reduce(
    (acc, e) => {
      acc.calories += Number(e.calories) || 0;
      acc.protein += Number(e.protein) || 0;
      acc.carbs += Number(e.carbs) || 0;
      acc.fat += Number(e.fat) || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const burnedToday = todayWorkouts.reduce((s, w) => s + (Number(w.caloriesBurned) || 0), 0);

  // 7-day activity (workouts per day)
  const activityMap = new Map();
  const weekKeys = dateRangeKeys(last7From, today);
  weekKeys.forEach((key) => activityMap.set(key, { date: key, sessions: 0, minutes: 0, calories: 0 }));

  const weekWindow = await Workout.find({
    user: userId,
    performedAt: { $gte: last7From },
  }).lean();

  weekWindow.forEach((w) => {
    const key = toDateKey(w.performedAt);
    const bucket = activityMap.get(key);
    if (!bucket) return;
    bucket.sessions += 1;
    bucket.minutes += Number(w.durationMin) || 0;
    bucket.calories += Number(w.caloriesBurned) || 0;
  });

  // 7-day calorie in/out trend
  const nutritionWindow = await NutritionEntry.find({
    user: userId,
    date: { $gte: last7From, $lt: addDays(today, 1) },
  }).lean();

  const calorieMap = new Map();
  weekKeys.forEach((key) => calorieMap.set(key, { date: key, calories: 0, burned: 0 }));
  nutritionWindow.forEach((e) => {
    const bucket = calorieMap.get(toDateKey(e.date));
    if (bucket) bucket.calories += Number(e.calories) || 0;
  });
  weekWindow.forEach((w) => {
    const bucket = calorieMap.get(toDateKey(w.performedAt));
    if (bucket) bucket.burned += Number(w.caloriesBurned) || 0;
  });

  const weeklyActivity = weekKeys.map((key) => {
    const a = activityMap.get(key);
    return { ...a, label: shortLabel(key) };
  });

  const caloriesTrend = weekKeys.map((key) => {
    const c = calorieMap.get(key);
    return { ...c, label: shortLabel(key) };
  });

  const weekTotals = weekWorkouts.reduce(
    (acc, w) => {
      acc.sessions += 1;
      acc.minutes += Number(w.durationMin) || 0;
      acc.calories += Number(w.caloriesBurned) || 0;
      acc.volume += workoutVolume(w);
      return acc;
    },
    { sessions: 0, minutes: 0, calories: 0, volume: 0 }
  );

  const weightChange30d =
    recentProgress.length >= 2
      ? Math.round((recentProgress[recentProgress.length - 1].weightKg - recentProgress[0].weightKg) * 10) / 10
      : 0;

  const todayDay = new Date().getUTCDay();
  const todayReminders = reminders
    .filter((r) => !r.daysOfWeek || r.daysOfWeek.includes(todayDay))
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 4);

  return {
    today: {
      date: todayKey,
      caloriesIn: Math.round(totals.calories),
      caloriesOut: Math.round(burnedToday),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      waterMl: water ? water.ml : 0,
      workouts: todayWorkouts.length,
    },
    targets: nutritionTargets(user),
    streak,
    week: weekTotals,
    latestProgress,
    weightChange30d,
    weeklyActivity,
    caloriesTrend,
    goals,
    recentWorkouts,
    recentMeals,
    notifications: { unread: unreadCount, items: notifications },
    reminders: todayReminders,
  };
}

async function getWorkoutAnalytics(userId, query = {}) {
  const { from, to, days } = resolveRange(query, 30);
  const workouts = await Workout.find({
    user: toObjectId(userId),
    performedAt: { $gte: from, $lt: endOfRange(to) },
  })
    .sort({ performedAt: 1 })
    .lean();

  const byDay = new Map();
  const keys = dateRangeKeys(from, to);
  keys.forEach((key) => byDay.set(key, { date: key, label: shortLabel(key), sessions: 0, minutes: 0, calories: 0, volume: 0 }));

  const categories = {};
  const exerciseMap = new Map();

  workouts.forEach((w) => {
    const key = toDateKey(w.performedAt);
    const volume = workoutVolume(w);
    const bucket = byDay.get(key);
    if (bucket) {
      bucket.sessions += 1;
      bucket.minutes += Number(w.durationMin) || 0;
      bucket.calories += Number(w.caloriesBurned) || 0;
      bucket.volume += volume;
    }
    categories[w.category] = (categories[w.category] || 0) + 1;

    (w.exercises || []).forEach((ex) => {
      const entry = exerciseMap.get(ex.name.toLowerCase()) || {
        name: ex.name,
        sessions: 0,
        bestWeight: 0,
        totalVolume: 0,
      };
      entry.sessions += 1;
      entry.bestWeight = Math.max(entry.bestWeight, Number(ex.weight) || 0);
      entry.totalVolume += (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(ex.weight) || 0);
      exerciseMap.set(ex.name.toLowerCase(), entry);
    });
  });

  const totals = workouts.reduce(
    (acc, w) => {
      acc.sessions += 1;
      acc.minutes += Number(w.durationMin) || 0;
      acc.calories += Number(w.caloriesBurned) || 0;
      acc.volume += workoutVolume(w);
      return acc;
    },
    { sessions: 0, minutes: 0, calories: 0, volume: 0 }
  );

  const topExercises = [...exerciseMap.values()].sort((a, b) => b.sessions - a.sessions).slice(0, 6);
  const personalRecords = [...exerciseMap.values()]
    .filter((e) => e.bestWeight > 0)
    .sort((a, b) => b.bestWeight - a.bestWeight)
    .slice(0, 6)
    .map((e) => ({ name: e.name, weight: e.bestWeight }));

  return {
    range: { from: toDateKey(from), to: toDateKey(to), days },
    totals: {
      ...totals,
      avgSessionMin: totals.sessions ? Math.round(totals.minutes / totals.sessions) : 0,
      activeDays: keys.filter((k) => (byDay.get(k) || {}).sessions > 0).length,
    },
    frequency: keys.map((key) => byDay.get(key)),
    categories: Object.entries(categories).map(([name, value]) => ({ name, value })),
    topExercises,
    personalRecords,
  };
}

async function getNutritionAnalytics(userId, query = {}) {
  const { from, to, days } = resolveRange(query, 30);
  const entries = await NutritionEntry.find({
    user: toObjectId(userId),
    date: { $gte: from, $lt: endOfRange(to) },
  })
    .sort({ date: 1 })
    .lean();

  const keys = dateRangeKeys(from, to);
  const dayMap = new Map();
  keys.forEach((key) =>
    dayMap.set(key, { date: key, label: shortLabel(key), calories: 0, protein: 0, carbs: 0, fat: 0, entries: 0 })
  );

  const mealDistribution = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 };
  const foodMap = new Map();
  const macroTotals = { protein: 0, carbs: 0, fat: 0 };

  entries.forEach((e) => {
    const bucket = dayMap.get(toDateKey(e.date));
    if (bucket) {
      bucket.calories += Number(e.calories) || 0;
      bucket.protein += Number(e.protein) || 0;
      bucket.carbs += Number(e.carbs) || 0;
      bucket.fat += Number(e.fat) || 0;
      bucket.entries += 1;
    }
    mealDistribution[e.mealType] = (mealDistribution[e.mealType] || 0) + (Number(e.calories) || 0);
    macroTotals.protein += Number(e.protein) || 0;
    macroTotals.carbs += Number(e.carbs) || 0;
    macroTotals.fat += Number(e.fat) || 0;

    const key = e.foodName.toLowerCase();
    const food = foodMap.get(key) || { name: e.foodName, count: 0, calories: 0 };
    food.count += 1;
    food.calories += Number(e.calories) || 0;
    foodMap.set(key, food);
  });

  const daily = keys.map((key) => dayMap.get(key));
  const loggedDays = daily.filter((d) => d.entries > 0);
  const avg = (field, list = loggedDays) =>
    list.length ? Math.round(list.reduce((s, d) => s + d[field], 0) / list.length) : 0;

  const macroCalories = {
    protein: macroTotals.protein * 4,
    carbs: macroTotals.carbs * 4,
    fat: macroTotals.fat * 9,
  };
  const macroTotalCal = macroCalories.protein + macroCalories.carbs + macroCalories.fat || 1;

  return {
    range: { from: toDateKey(from), to: toDateKey(to), days },
    daily,
    totals: {
      entries: entries.length,
      calories: Math.round(entries.reduce((s, e) => s + (Number(e.calories) || 0), 0)),
      loggedDays: loggedDays.length,
    },
    averages: {
      calories: avg('calories'),
      protein: avg('protein'),
      carbs: avg('carbs'),
      fat: avg('fat'),
    },
    macroSplit: {
      protein: Math.round((macroCalories.protein / macroTotalCal) * 100),
      carbs: Math.round((macroCalories.carbs / macroTotalCal) * 100),
      fat: Math.round((macroCalories.fat / macroTotalCal) * 100),
    },
    macroTotals: {
      protein: Math.round(macroTotals.protein),
      carbs: Math.round(macroTotals.carbs),
      fat: Math.round(macroTotals.fat),
    },
    mealDistribution: Object.entries(mealDistribution).map(([name, value]) => ({ name, value: Math.round(value) })),
    topFoods: [...foodMap.values()].sort((a, b) => b.count - a.count).slice(0, 6),
  };
}

async function getProgressAnalytics(userId, query = {}) {
  const { from, to, days } = resolveRange(query, 90);
  const records = await Progress.find({
    user: toObjectId(userId),
    date: { $gte: from, $lt: endOfRange(to) },
  })
    .sort({ date: 1 })
    .lean();

  const weight = records
    .filter((r) => r.weightKg !== undefined && r.weightKg !== null)
    .map((r) => ({
      date: toDateKey(r.date),
      label: shortLabel(toDateKey(r.date)),
      weightKg: r.weightKg,
      bodyFatPct: r.bodyFatPct || null,
    }));

  const measurementKeys = ['chest', 'waist', 'hips', 'arms', 'thighs', 'shoulders', 'neck'];
  const measurements = records
    .filter((r) => r.measurements && Object.keys(r.measurements).length)
    .map((r) => {
      const row = { date: toDateKey(r.date), label: shortLabel(toDateKey(r.date)) };
      measurementKeys.forEach((k) => {
        if (r.measurements[k] !== undefined) row[k] = r.measurements[k];
      });
      return row;
    });

  const performanceMap = new Map();
  records.forEach((r) => {
    (r.performance || []).forEach((p) => {
      const entry = performanceMap.get(p.label) || {
        label: p.label,
        unit: p.unit || '',
        value: p.value,
        date: toDateKey(r.date),
        history: [],
      };
      entry.value = p.value;
      entry.unit = p.unit || entry.unit;
      entry.date = toDateKey(r.date);
      entry.history.push({ date: toDateKey(r.date), value: p.value });
      performanceMap.set(p.label, entry);
    });
  });

  const firstWeight = weight.length ? weight[0].weightKg : null;
  const lastWeight = weight.length ? weight[weight.length - 1].weightKg : null;

  return {
    range: { from: toDateKey(from), to: toDateKey(to), days },
    weight,
    measurements,
    measurementKeys,
    performance: [...performanceMap.values()],
    summary: {
      records: records.length,
      startWeight: firstWeight,
      currentWeight: lastWeight,
      change: firstWeight !== null && lastWeight !== null ? Math.round((lastWeight - firstWeight) * 10) / 10 : 0,
      latestBodyFat: records.filter((r) => r.bodyFatPct).slice(-1)[0]?.bodyFatPct || null,
      latestRestingHr: records.filter((r) => r.restingHeartRate).slice(-1)[0]?.restingHeartRate || null,
    },
  };
}

module.exports = {
  getDashboard,
  getWorkoutAnalytics,
  getNutritionAnalytics,
  getProgressAnalytics,
  workoutVolume,
  computeStreak,
  shortLabel,
  toObjectId,
};
