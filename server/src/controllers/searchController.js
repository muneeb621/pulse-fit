'use strict';

const { Workout, NutritionEntry, User } = require('../models');
const { ok } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const type = ['workouts', 'nutrition', 'users', 'all'].includes(req.query.type) ? req.query.type : 'all';

  if (q.length < 2) {
    return ok(res, { query: q, workouts: [], nutrition: [], users: [] });
  }

  const regex = new RegExp(escapeRegex(q), 'i');
  const wantWorkouts = type === 'all' || type === 'workouts';
  const wantNutrition = type === 'all' || type === 'nutrition';
  const wantUsers = type === 'all' || type === 'users';

  const [workouts, nutrition, users] = await Promise.all([
    wantWorkouts
      ? Workout.find({
          user: req.user._id,
          $or: [{ title: regex }, { notes: regex }, { tags: regex }, { 'exercises.name': regex }],
        })
          .sort({ performedAt: -1 })
          .limit(6)
          .select('title category performedAt durationMin caloriesBurned tags exercises')
          .lean()
      : [],
    wantNutrition
      ? NutritionEntry.find({ user: req.user._id, foodName: regex })
          .sort({ date: -1 })
          .limit(6)
          .select('foodName mealType date calories protein carbs fat servingSize')
          .lean()
      : [],
    wantUsers
      ? User.find({
          _id: { $ne: req.user._id },
          'privacy.profilePublic': true,
          $or: [{ name: regex }, { username: regex }],
        })
          .limit(6)
          .select('name username avatar bio followers')
          .lean()
      : [],
  ]);

  return ok(res, {
    query: q,
    workouts: workouts.map((w) => ({
      id: w._id,
      title: w.title,
      category: w.category,
      performedAt: w.performedAt,
      durationMin: w.durationMin,
      caloriesBurned: w.caloriesBurned,
      tags: w.tags,
      exerciseCount: (w.exercises || []).length,
    })),
    nutrition: nutrition.map((e) => ({
      id: e._id,
      foodName: e.foodName,
      mealType: e.mealType,
      date: e.date,
      calories: e.calories,
      protein: e.protein,
      carbs: e.carbs,
      fat: e.fat,
      servingSize: e.servingSize,
    })),
    users: users.map((u) => ({
      id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar || `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(u.username)}`,
      bio: u.bio,
      followersCount: (u.followers || []).length,
      isFollowing: (req.user.following || []).some((id) => String(id) === String(u._id)),
    })),
  });
});

module.exports = { search };
