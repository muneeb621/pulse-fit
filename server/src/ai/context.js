'use strict';

const { Workout, NutritionEntry, WaterLog, Progress, Goal } = require('../models');
const { nutritionTargets } = require('../utils/nutrition');
const { addDays, startOfToday, startOfWeek, toDateKey } = require('../utils/date');
const { workoutVolume, computeStreak, toObjectId } = require('../services/analyticsService');

const GOAL_LABELS = {
  lose_weight: 'lose weight',
  build_muscle: 'build muscle',
  improve_endurance: 'improve endurance',
  stay_active: 'stay active',
  general_fitness: 'general fitness',
};

const ACTIVITY_LABELS = {
  sedentary: 'sedentary',
  light: 'lightly active',
  moderate: 'moderately active',
  active: 'very active',
  athlete: 'athlete-level',
};

const GENDER_LABELS = {
  male: 'male',
  female: 'female',
  other: 'other',
  prefer_not_to_say: 'not specified',
};

function round(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round((Number(value) || 0) * factor) / factor;
}

function num(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function sumNutrition(entries) {
  return entries.reduce(
    (acc, entry) => {
      acc.calories += num(entry.calories);
      acc.protein += num(entry.protein);
      acc.carbs += num(entry.carbs);
      acc.fat += num(entry.fat);
      acc.entries += 1;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, entries: 0 }
  );
}

function summarizeWorkouts(list) {
  const activeDays = new Set();
  return list.reduce(
    (acc, workout) => {
      activeDays.add(toDateKey(workout.performedAt));
      acc.sessions += 1;
      acc.minutes += num(workout.durationMin);
      acc.calories += num(workout.caloriesBurned);
      acc.volume += workoutVolume(workout);
      return acc;
    },
    { sessions: 0, activeDays: 0, minutes: 0, calories: 0, volume: 0, _days: activeDays }
  );
}

function finishSummary(summary) {
  const { _days: days, ...rest } = summary;
  return {
    ...rest,
    minutes: Math.round(rest.minutes),
    calories: Math.round(rest.calories),
    volume: Math.round(rest.volume),
    activeDays: days.size,
  };
}

function ageFrom(dateOfBirth) {
  if (!dateOfBirth) return null;
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < birth.getUTCDate())) age -= 1;
  return age >= 10 && age <= 110 ? age : null;
}

function goalProgressPct(goal) {
  const start = num(goal.startValue);
  const target = num(goal.targetValue);
  const current = num(goal.currentValue);
  if (!Number.isFinite(target) || target === start) return current >= target ? 100 : 0;
  const pct = ((current - start) / (target - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

function describeExercise(exercise) {
  const name = String(exercise.name || '').trim();
  if (!name) return '';
  if (num(exercise.weight) > 0) {
    const reps = num(exercise.reps) > 0 ? ` x ${num(exercise.reps)}` : '';
    return `${name} ${num(exercise.weight)} kg${reps}`;
  }
  if (num(exercise.distanceKm) > 0) return `${name} ${num(exercise.distanceKm)} km`;
  if (num(exercise.reps) > 0) return `${name} ${num(exercise.reps)} reps`;
  return name;
}

/**
 * Build a compact, deeply personal coaching context from the member's live data.
 * Only aggregates and a handful of recent items are kept so prompts stay small.
 */
async function buildUserContext(user) {
  const userId = toObjectId(user._id);
  const today = startOfToday();
  const todayKey = toDateKey(today);
  const weekStart = startOfWeek(today);
  const last7From = addDays(today, -6);
  const last28From = addDays(today, -27);
  const trendFrom = addDays(today, -30);
  const horizonEnd = addDays(today, 1);

  const [
    streak,
    weekWorkouts,
    last7Workouts,
    last28Workouts,
    recentWorkoutsRaw,
    todayEntries,
    nutritionLast7,
    waterLast7,
    progressRecent,
    activeGoals,
  ] = await Promise.all([
    computeStreak(userId),
    Workout.find({ user: userId, performedAt: { $gte: weekStart, $lt: horizonEnd } }).lean(),
    Workout.find({ user: userId, performedAt: { $gte: last7From, $lt: horizonEnd } }).sort({ performedAt: 1 }).lean(),
    Workout.find({ user: userId, performedAt: { $gte: last28From, $lt: horizonEnd } }).sort({ performedAt: -1 }).lean(),
    Workout.find({ user: userId, performedAt: { $lt: horizonEnd } }).sort({ performedAt: -1 }).limit(6).lean(),
    NutritionEntry.find({ user: userId, date: today }).lean(),
    NutritionEntry.find({ user: userId, date: { $gte: last7From, $lt: horizonEnd } }).sort({ date: 1 }).lean(),
    WaterLog.find({ user: userId, date: { $gte: last7From, $lt: horizonEnd } }).sort({ date: 1 }).lean(),
    Progress.find({ user: userId, date: { $lt: horizonEnd } }).sort({ date: -1 }).limit(60).lean(),
    Goal.find({ user: userId, status: 'active' }).sort({ deadline: 1, createdAt: -1 }).limit(5).lean(),
  ]);

  const targets = nutritionTargets(user);

  // ── Training ────────────────────────────────────────────────────────────
  const weekSummary = finishSummary(summarizeWorkouts(weekWorkouts));
  const last7 = finishSummary(summarizeWorkouts(last7Workouts));
  const last28Raw = summarizeWorkouts(last28Workouts);
  const last28 = finishSummary(last28Raw);
  const avgSessionsPerWeek28 = round(last28.sessions / 4, 1);

  const categoryCounts = {};
  last28Workouts.forEach((workout) => {
    categoryCounts[workout.category] = (categoryCounts[workout.category] || 0) + 1;
  });
  const categoryMix = Object.entries(categoryCounts)
    .map(([category, sessions]) => ({ category, sessions }))
    .sort((a, b) => b.sessions - a.sessions);

  const exerciseStats = new Map();
  last28Workouts.forEach((workout) => {
    (workout.exercises || []).forEach((exercise) => {
      const name = String(exercise.name || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      const current = exerciseStats.get(key) || { name, sessions: 0, bestWeight: 0, bestSet: '' };
      current.sessions += 1;
      const weight = num(exercise.weight);
      if (weight > current.bestWeight) {
        current.bestWeight = weight;
        const reps = num(exercise.reps);
        const sets = num(exercise.sets);
        current.bestSet = [reps ? `${reps} reps` : '', sets ? `${sets} sets` : ''].filter(Boolean).join(' x ');
      }
      exerciseStats.set(key, current);
    });
  });
  const topExercises = [...exerciseStats.values()]
    .sort((a, b) => b.sessions - a.sessions || b.bestWeight - a.bestWeight)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      sessions: item.sessions,
      bestWeight: item.bestWeight || null,
      bestSet: item.bestSet || null,
    }));

  const recentWorkouts = recentWorkoutsRaw.map((workout) => ({
    date: toDateKey(workout.performedAt),
    title: workout.title,
    category: workout.category,
    durationMin: round(num(workout.durationMin)),
    caloriesBurned: round(num(workout.caloriesBurned)),
    volume: round(workoutVolume(workout)),
    exercises: (workout.exercises || [])
      .slice()
      .sort((a, b) => num(b.sets) * num(b.reps) * num(b.weight) - num(a.sets) * num(a.reps) * num(a.weight))
      .slice(0, 3)
      .map(describeExercise)
      .filter(Boolean),
  }));

  const todayWorkouts = last7Workouts.filter((workout) => toDateKey(workout.performedAt) === todayKey);

  // ── Nutrition & hydration ───────────────────────────────────────────────
  const todayNutritionRaw = sumNutrition(todayEntries);
  const todayNutrition = {
    calories: Math.round(todayNutritionRaw.calories),
    protein: Math.round(todayNutritionRaw.protein),
    carbs: Math.round(todayNutritionRaw.carbs),
    fat: Math.round(todayNutritionRaw.fat),
    entries: todayNutritionRaw.entries,
    caloriesRemaining: Math.round(targets.calories - todayNutritionRaw.calories),
    proteinRemaining: Math.max(0, Math.round(targets.protein - todayNutritionRaw.protein)),
  };

  const nutritionDays = new Map();
  nutritionLast7.forEach((entry) => {
    const key = toDateKey(entry.date);
    const bucket = nutritionDays.get(key) || { calories: 0, protein: 0, carbs: 0, fat: 0, entries: 0 };
    bucket.calories += num(entry.calories);
    bucket.protein += num(entry.protein);
    bucket.carbs += num(entry.carbs);
    bucket.fat += num(entry.fat);
    bucket.entries += 1;
    nutritionDays.set(key, bucket);
  });
  const loggedFoodDays = nutritionDays.size;
  const foodTotals = [...nutritionDays.values()].reduce(
    (acc, day) => {
      acc.calories += day.calories;
      acc.protein += day.protein;
      acc.carbs += day.carbs;
      acc.fat += day.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const waterDays = new Map();
  waterLast7.forEach((entry) => {
    const key = toDateKey(entry.date);
    waterDays.set(key, (waterDays.get(key) || 0) + num(entry.ml));
  });
  const todayWaterMl = Math.round(waterDays.get(todayKey) || 0);
  const loggedWaterDays = waterDays.size;
  const avgWaterMl = loggedWaterDays
    ? Math.round([...waterDays.values()].reduce((sum, ml) => sum + ml, 0) / loggedWaterDays)
    : 0;

  // ── Progress & goals ────────────────────────────────────────────────────
  const latestProgress = progressRecent[0] || null;
  const progressWindow = progressRecent.filter((entry) => entry.date >= trendFrom);
  const trendBase = progressWindow.length >= 2 ? progressWindow[progressWindow.length - 1] : null;

  let weightChange30d = null;
  let weightChangeDays = null;
  if (
    latestProgress &&
    trendBase &&
    latestProgress.weightKg !== undefined &&
    latestProgress.weightKg !== null &&
    trendBase.weightKg !== undefined &&
    trendBase.weightKg !== null
  ) {
    weightChange30d = round(num(latestProgress.weightKg) - num(trendBase.weightKg), 1);
    weightChangeDays = Math.max(
      1,
      Math.round((new Date(latestProgress.date).getTime() - new Date(trendBase.date).getTime()) / 86400000)
    );
  }

  const progress = latestProgress
    ? {
        latestDate: toDateKey(latestProgress.date),
        weightKg: latestProgress.weightKg !== undefined && latestProgress.weightKg !== null ? round(latestProgress.weightKg, 1) : null,
        bodyFatPct:
          latestProgress.bodyFatPct !== undefined && latestProgress.bodyFatPct !== null ? round(latestProgress.bodyFatPct, 1) : null,
        restingHeartRate: latestProgress.restingHeartRate ?? null,
        waistCm: latestProgress.measurements?.waist ?? null,
        weightChange30d,
        weightChangeDays,
        trendBaseDate: trendBase ? toDateKey(trendBase.date) : null,
      }
    : null;

  const goals = activeGoals.map((goal) => ({
    title: goal.title,
    type: goal.type,
    currentValue: round(goal.currentValue, 1),
    targetValue: round(goal.targetValue, 1),
    unit: goal.unit || '',
    progressPct: goalProgressPct(goal),
    deadline: goal.deadline ? toDateKey(goal.deadline) : null,
  }));

  const profile = {
    name: user.name,
    firstName: String(user.name || 'Athlete').trim().split(/\s+/)[0],
    age: ageFrom(user.dateOfBirth),
    gender: GENDER_LABELS[user.gender] || 'not specified',
    heightCm: user.heightCm ?? null,
    weightKg: user.weightKg ?? null,
    fitnessGoal: user.fitnessGoal || 'general_fitness',
    goalLabel: GOAL_LABELS[user.fitnessGoal] || 'general fitness',
    activityLevel: user.activityLevel || 'moderate',
    activityLabel: ACTIVITY_LABELS[user.activityLevel] || 'moderately active',
    units: user.units || 'metric',
  };

  return {
    generatedAt: new Date().toISOString(),
    todayKey,
    profile,
    targets,
    streak,
    week: weekSummary,
    last7,
    last28: { ...last28, avgSessionsPerWeek: avgSessionsPerWeek28 },
    categoryMix,
    topExercises,
    recentWorkouts,
    today: {
      workouts: todayWorkouts.length,
      caloriesBurned: Math.round(todayWorkouts.reduce((sum, workout) => sum + num(workout.caloriesBurned), 0)),
      nutrition: todayNutrition,
      waterMl: todayWaterMl,
      waterRemainingMl: Math.max(0, Math.round(targets.waterMl - todayWaterMl)),
    },
    nutrition7d: {
      loggedDays: loggedFoodDays,
      avgCalories: loggedFoodDays ? Math.round(foodTotals.calories / loggedFoodDays) : 0,
      avgProtein: loggedFoodDays ? Math.round(foodTotals.protein / loggedFoodDays) : 0,
      avgCarbs: loggedFoodDays ? Math.round(foodTotals.carbs / loggedFoodDays) : 0,
      avgFat: loggedFoodDays ? Math.round(foodTotals.fat / loggedFoodDays) : 0,
    },
    hydration7d: {
      loggedDays: loggedWaterDays,
      avgWaterMl,
    },
    progress,
    goals,
  };
}

/** Convert the structured context into compact prompt lines for the LLM. */
function contextToPrompt(context) {
  const { profile: p, targets, today, week, last7, last28, nutrition7d, hydration7d, progress, goals } = context;
  const lines = [];

  const profileBits = [`${p.age ? `${p.age} years` : 'age not set'}`, p.gender];
  if (p.heightCm) profileBits.push(`${p.heightCm} cm`);
  if (p.weightKg) profileBits.push(`profile weight ${p.weightKg} kg`);
  lines.push(
    `- Member: ${p.name} (${profileBits.join(', ')}). Goal: ${p.goalLabel}; activity level: ${p.activityLabel}.`
  );
  lines.push(
    `- Daily targets: ${targets.calories} kcal, ${targets.protein} g protein, ${targets.carbs} g carbs, ${targets.fat} g fat, ${round(
      targets.waterMl / 1000,
      1
    )} L water.`
  );
  lines.push(
    `- Streak: ${context.streak} day(s). This calendar week: ${week.sessions} session(s), ${week.minutes} min, ${
      week.activeDays
    } active day(s), volume ${week.volume} kg.`
  );
  lines.push(
    `- Last 7 days: ${last7.sessions} session(s) across ${last7.activeDays} active day(s), ${last7.minutes} min, volume ${last7.volume} kg. Last 28 days: ${
      last28.sessions
    } session(s), ${last28.activeDays} active day(s), ${last28.avgSessionsPerWeek} sessions/week average.`
  );
  if (context.categoryMix.length) {
    lines.push(`- Training mix (28 days): ${context.categoryMix.map((c) => `${c.category} ${c.sessions}`).join(', ')}.`);
  }
  if (context.recentWorkouts.length) {
    lines.push(
      `- Recent workouts (newest first): ${context.recentWorkouts
        .map(
          (w) =>
            `${w.date} "${w.title}" (${w.category}, ${w.durationMin} min${w.exercises.length ? `; ${w.exercises.join(', ')}` : ''})`
        )
        .join('; ')}.`
    );
  }
  if (context.topExercises.length) {
    lines.push(
      `- Most-trained exercises (28 days): ${context.topExercises
        .map((e) => `${e.name} ${e.sessions}x${e.bestWeight ? `, best ${e.bestWeight} kg` : ''}`)
        .join('; ')}.`
    );
  }

  if (today.nutrition.entries > 0) {
    lines.push(
      `- Today so far: ${today.nutrition.calories} kcal, ${today.nutrition.protein} g protein, ${today.nutrition.carbs} g carbs, ${today.nutrition.fat} g fat; ${today.nutrition.caloriesRemaining} kcal and ${today.nutrition.proteinRemaining} g protein remaining against target.`
    );
  } else {
    lines.push('- Today so far: no meals logged yet.');
  }
  lines.push(
    `- Today so far: ${today.workouts} workout(s) burning ${today.caloriesBurned} kcal; ${round(today.waterMl / 1000, 1)} L water logged of ${round(
      targets.waterMl / 1000,
      1
    )} L target.`
  );
  if (nutrition7d.loggedDays > 0) {
    lines.push(
      `- Last 7 days nutrition (${nutrition7d.loggedDays} logged day(s)): averaged ${nutrition7d.avgCalories} kcal, ${nutrition7d.avgProtein} g protein, ${nutrition7d.avgCarbs} g carbs, ${nutrition7d.avgFat} g fat per logged day.`
    );
  } else {
    lines.push('- Last 7 days nutrition: no meals logged.');
  }
  if (hydration7d.loggedDays > 0) {
    lines.push(`- Last 7 days hydration: averaged ${round(hydration7d.avgWaterMl / 1000, 1)} L per logged day.`);
  }

  if (progress) {
    const weight = progress.weightKg !== null ? `latest weight ${progress.weightKg} kg (${progress.latestDate})` : 'no weight logged';
    const trend =
      progress.weightChange30d !== null
        ? `, change over last ${progress.weightChangeDays} days: ${progress.weightChange30d > 0 ? '+' : ''}${progress.weightChange30d} kg`
        : ', no earlier weight to compare in the last 30 days';
    const extras = [];
    if (progress.bodyFatPct !== null) extras.push(`body fat ${progress.bodyFatPct}%`);
    if (progress.waistCm !== null) extras.push(`waist ${progress.waistCm} cm`);
    if (progress.restingHeartRate !== null) extras.push(`resting HR ${progress.restingHeartRate} bpm`);
    lines.push(`- Progress: ${weight}${trend}${extras.length ? `; ${extras.join(', ')}` : ''}.`);
  } else {
    lines.push('- Progress: no check-ins logged yet.');
  }

  if (goals.length) {
    lines.push(
      `- Active goals: ${goals
        .map(
          (g) =>
            `"${g.title}" (${g.type}) ${g.currentValue}/${g.targetValue}${g.unit ? ` ${g.unit}` : ''}, ${g.progressPct}% complete${
              g.deadline ? `, due ${g.deadline}` : ''
            }`
        )
        .join('; ')}.`
    );
  } else {
    lines.push('- Active goals: none set.');
  }

  return lines.join('\n');
}

/** Small, client-safe snapshot for the AI Coach sidebar. */
function buildSnapshot(context) {
  const { profile, targets, today, week, streak, progress, goals } = context;
  return {
    firstName: profile.firstName,
    fitnessGoal: profile.fitnessGoal,
    goalLabel: profile.goalLabel,
    streak,
    weekSessions: week.sessions,
    weekMinutes: week.minutes,
    calories: { today: today.nutrition.calories, target: targets.calories, remaining: today.nutrition.caloriesRemaining },
    protein: { today: today.nutrition.protein, target: targets.protein, remaining: today.nutrition.proteinRemaining },
    carbs: { today: today.nutrition.carbs, target: targets.carbs },
    fat: { today: today.nutrition.fat, target: targets.fat },
    water: { todayMl: today.waterMl, targetMl: targets.waterMl, remainingMl: today.waterRemainingMl },
    weight: {
      latestKg: progress?.weightKg ?? null,
      change30d: progress?.weightChange30d ?? null,
      latestDate: progress?.latestDate ?? null,
    },
    goalCount: goals.length,
    topGoal: goals.find((goal) => goal.progressPct < 100) || goals[0] || null,
    recentWorkout: context.recentWorkouts[0] || null,
    generatedAt: context.generatedAt,
  };
}

/** Context-aware starter prompts that reference the member's real numbers. */
function buildSuggestedPrompts(context) {
  const { today, targets, week, progress, goals, profile } = context;
  const prompts = [];

  if (today.nutrition.proteinRemaining >= 10) {
    prompts.push(`How do I hit my remaining ${today.nutrition.proteinRemaining} g of protein today?`);
  } else if (today.nutrition.entries === 0) {
    prompts.push(`What should I eat today to hit ${targets.calories} kcal and ${targets.protein} g protein?`);
  } else {
    prompts.push('How can I keep my protein on target for the rest of the week?');
  }

  if (week.sessions < 3) {
    prompts.push(`What should I train next for my ${profile.goalLabel} goal?`);
  } else {
    prompts.push('Review my training this week and suggest one improvement.');
  }

  if (progress?.weightChange30d !== null && progress?.weightChange30d !== undefined) {
    prompts.push('Is my weight trend moving in the right direction?');
  } else if (today.waterMl < targets.waterMl * 0.6) {
    prompts.push('How much water should I still drink today?');
  } else {
    prompts.push('How can I improve my recovery this week?');
  }

  if (goals.length) {
    prompts.push(`What is the next step toward "${(goals.find((g) => g.progressPct < 100) || goals[0]).title}"?`);
  } else {
    prompts.push('Help me set one clear goal for the next four weeks.');
  }

  return [...new Set(prompts)].slice(0, 4);
}

/** Short welcome message built from live context (no provider call needed). */
function buildGreeting(context) {
  const { profile, today, targets, week, streak } = context;
  const name = profile.firstName;
  if (week.sessions > 0 && streak > 0) {
    return `Hi ${name}. You're on a ${streak}-day streak with ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week. Ask me about training, nutrition, recovery or your progress — I'll use your latest data.`;
  }
  if (today.nutrition.entries === 0 && today.waterMl === 0) {
    return `Hi ${name}. Your daily targets are ${targets.calories} kcal and ${targets.protein} g protein. Nothing is logged yet today — I can help you plan a workout or build the first meal around your goal.`;
  }
  return `Hi ${name}. I'm your PulseFit Coach. I can help with training, nutrition, recovery or your progress using your live logs and a curated evidence library. What would you like to work on?`;
}

module.exports = {
  buildUserContext,
  contextToPrompt,
  buildSnapshot,
  buildSuggestedPrompts,
  buildGreeting,
  GOAL_LABELS,
};
