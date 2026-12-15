'use strict';

const { parseDateOnly } = require('./date');

/**
 * Suggested daily targets using Mifflin-St Jeor + activity factor and goal adjustment.
 * Falls back to sane defaults when profile data is missing.
 */
function nutritionTargets(user = {}) {
  const weight = Number(user.weightKg) || 75;
  const height = Number(user.heightCm) || 175;
  const age = user.dateOfBirth
    ? Math.max(16, Math.floor((Date.now() - new Date(user.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000)))
    : 28;

  const genderOffset = user.gender === 'female' ? -161 : user.gender === 'male' ? 5 : -78;
  const bmr = 10 * weight + 6.25 * height - 5 * age + genderOffset;

  const activityFactors = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    athlete: 1.9,
  };
  const factor = activityFactors[user.activityLevel] || 1.45;

  const goalAdjustment = {
    lose_weight: -400,
    build_muscle: 300,
    improve_endurance: 150,
    stay_active: 0,
    general_fitness: 0,
  };

  let calories = Math.round((bmr * factor + (goalAdjustment[user.fitnessGoal] || 0)) / 10) * 10;
  calories = Math.min(4200, Math.max(1400, calories));

  const protein = Math.round(weight * (user.fitnessGoal === 'build_muscle' ? 2 : 1.7));
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(60, Math.round((calories - protein * 4 - fat * 9) / 4));

  return {
    calories,
    protein,
    carbs,
    fat,
    waterMl: Math.round(weight * 35),
  };
}

module.exports = { nutritionTargets, parseDateOnly };
