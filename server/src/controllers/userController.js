'use strict';

const fs = require('fs');
const path = require('path');
const { User, Workout, NutritionEntry, Progress, Goal, Notification, Reminder, Feedback, Post } = require('../models');
const { notify } = require('../services/notificationService');
const { clearAuthCookie } = require('../services/tokenService');
const { ok } = require('../utils/response');
const { toDateKey, addDays } = require('../utils/date');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const config = require('../config/env');

const PROFILE_FIELDS = [
  'name',
  'username',
  'email',
  'avatar',
  'bio',
  'dateOfBirth',
  'gender',
  'heightCm',
  'weightKg',
  'fitnessGoal',
  'activityLevel',
];

const getMe = asyncHandler(async (req, res) => ok(res, { user: req.user.toPublicJSON() }));

const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('Account not found', 404);

  if (req.body.username) {
    const username = String(req.body.username).toLowerCase().trim();
    if (username !== user.username) {
      const taken = await User.findOne({ username, _id: { $ne: user._id } }).select('_id');
      if (taken) throw new AppError('That username is already taken.', 409, [{ field: 'username', message: 'Username already taken.' }]);
      user.username = username;
    }
  }

  if (req.body.email) {
    const email = String(req.body.email).toLowerCase().trim();
    if (email !== user.email) {
      const taken = await User.findOne({ email, _id: { $ne: user._id } }).select('_id');
      if (taken) throw new AppError('That email is already in use.', 409, [{ field: 'email', message: 'Email already in use.' }]);
      user.email = email;
    }
  }

  PROFILE_FIELDS.forEach((field) => {
    if (field === 'username' || field === 'email') return;
    if (req.body[field] === undefined) return;
    if (field === 'dateOfBirth') {
      user.dateOfBirth = req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : undefined;
      return;
    }
    user[field] = req.body[field];
  });

  await user.save();
  return ok(res, { user: user.toPublicJSON() });
});

const updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('Account not found', 404);

  if (req.body.units) user.units = req.body.units;
  if (req.body.theme) user.theme = req.body.theme;
  if (req.body.notifications && typeof req.body.notifications === 'object') {
    const allowed = ['workoutReminders', 'mealReminders', 'goalAchievements', 'social', 'email'];
    allowed.forEach((key) => {
      if (typeof req.body.notifications[key] === 'boolean') {
        user.notifications[key] = req.body.notifications[key];
      }
    });
  }

  await user.save();
  return ok(res, { user: user.toPublicJSON() });
});

const updatePrivacy = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('Account not found', 404);
  if (typeof req.body.profilePublic === 'boolean') user.privacy.profilePublic = req.body.profilePublic;
  if (typeof req.body.shareProgress === 'boolean') user.privacy.shareProgress = req.body.shareProgress;
  await user.save();
  return ok(res, { user: user.toPublicJSON() });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please choose an image to upload.', 400);
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('Account not found', 404);

  if (user.avatar && user.avatar.startsWith('/uploads/')) {
    const oldPath = path.join(config.uploadDir, path.basename(user.avatar));
    fs.promises.unlink(oldPath).catch(() => {});
  }

  user.avatar = `/uploads/${req.file.filename}`;
  await user.save();
  return ok(res, { user: user.toPublicJSON() });
});

const getPublicProfile = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError('User not found', 404);

  const isSelf = String(target._id) === String(req.user._id);
  const isFollowing = (target.followers || []).some((id) => String(id) === String(req.user._id));
  if (!target.privacy.profilePublic && !isSelf && !isFollowing) {
    throw new AppError('This profile is private.', 403);
  }

  const [postsCount, workoutCount, latestProgress, recentWorkouts] = await Promise.all([
    Post.countDocuments({ author: target._id }),
    Workout.countDocuments({ user: target._id }),
    target.privacy.shareProgress || isSelf
      ? Progress.findOne({ user: target._id }).sort({ date: -1 }).select('weightKg bodyFatPct date').lean()
      : null,
    Workout.find({ user: target._id })
      .sort({ performedAt: -1 })
      .limit(3)
      .select('title category performedAt durationMin caloriesBurned')
      .lean(),
  ]);

  const progressSeries =
    target.privacy.shareProgress || isSelf
      ? await Progress.find({ user: target._id, date: { $gte: addDays(new Date(), -90) } })
          .sort({ date: 1 })
          .select('date weightKg')
          .lean()
      : [];

  return ok(res, {
    user: target.toPublicJSON({ includePrivate: isSelf }),
    stats: {
      posts: postsCount,
      workouts: workoutCount,
      followers: target.followersCount,
      following: target.followingCount,
    },
    isSelf,
    isFollowing,
    latestProgress,
    progressSeries: progressSeries.map((p) => ({ date: toDateKey(p.date), weightKg: p.weightKg })),
    recentWorkouts,
  });
});

const follow = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (String(targetId) === String(req.user._id)) {
    throw new AppError('You cannot follow yourself.', 400);
  }
  const target = await User.findById(targetId);
  if (!target) throw new AppError('User not found', 404);

  const alreadyFollowing = (target.followers || []).some((id) => String(id) === String(req.user._id));

  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } }),
    User.updateOne({ _id: target._id }, { $addToSet: { followers: req.user._id } }),
  ]);

  if (!alreadyFollowing) {
    await notify({
      user: target._id,
      type: 'follower',
      title: 'New follower',
      message: `${req.user.name} started following you.`,
      link: `/u/${req.user._id}`,
    });
  }

  return ok(res, {
    following: true,
    followersCount: target.followersCount + (alreadyFollowing ? 0 : 1),
  });
});

const unfollow = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError('User not found', 404);

  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $pull: { following: target._id } }),
    User.updateOne({ _id: target._id }, { $pull: { followers: req.user._id } }),
  ]);

  return ok(res, { following: false, followersCount: Math.max(0, target.followersCount - 1) });
});

const suggestedUsers = asyncHandler(async (req, res) => {
  const exclude = [req.user._id, ...(req.user.following || [])];
  const users = await User.find({ _id: { $nin: exclude }, 'privacy.profilePublic': true })
    .sort({ createdAt: 1 })
    .limit(5)
    .select('name username avatar bio fitnessGoal followers')
    .lean();

  return ok(res, {
    users: users.map((u) => ({
      id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar || `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(u.username)}`,
      bio: u.bio,
      fitnessGoal: u.fitnessGoal,
      followersCount: (u.followers || []).length,
      isFollowing: false,
    })),
  });
});

const searchUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return ok(res, { users: [] });
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'i');
  const users = await User.find({
    _id: { $ne: req.user._id },
    'privacy.profilePublic': true,
    $or: [{ name: regex }, { username: regex }],
  })
    .select('name username avatar bio fitnessGoal followers')
    .limit(12)
    .lean();

  return ok(res, {
    users: users.map((u) => ({
      id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar || `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(u.username)}`,
      bio: u.bio,
      fitnessGoal: u.fitnessGoal,
      followersCount: (u.followers || []).length,
      isFollowing: (req.user.following || []).some((id) => String(id) === String(u._id)),
    })),
  });
});

const exportData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [workouts, nutrition, progress, goals, reminders, feedback, posts] = await Promise.all([
    Workout.find({ user: userId }).lean(),
    NutritionEntry.find({ user: userId }).lean(),
    Progress.find({ user: userId }).lean(),
    Goal.find({ user: userId }).lean(),
    Reminder.find({ user: userId }).lean(),
    Feedback.find({ user: userId }).lean(),
    Post.find({ author: userId }).lean(),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    profile: req.user.toPublicJSON(),
    workouts,
    nutrition,
    progress,
    goals,
    reminders,
    feedback,
    posts,
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="pulsefit-export.json"');
  return res.json({ success: true, data: payload });
});

const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new AppError('Account not found', 404);

  const matches = await user.comparePassword(password || '');
  if (!matches) throw new AppError('Password is incorrect.', 400);

  await Promise.all([
    Workout.deleteMany({ user: user._id }),
    NutritionEntry.deleteMany({ user: user._id }),
    Progress.deleteMany({ user: user._id }),
    Goal.deleteMany({ user: user._id }),
    Notification.deleteMany({ user: user._id }),
    Reminder.deleteMany({ user: user._id }),
    Feedback.deleteMany({ user: user._id }),
    Post.deleteMany({ author: user._id }),
    User.updateMany({}, { $pull: { followers: user._id, following: user._id } }),
  ]);

  if (user.avatar && user.avatar.startsWith('/uploads/')) {
    fs.promises.unlink(path.join(config.uploadDir, path.basename(user.avatar))).catch(() => {});
  }

  await user.deleteOne();
  clearAuthCookie(res);
  return ok(res, { message: 'Account deleted.' });
});

module.exports = {
  getMe,
  updateMe,
  updatePreferences,
  updatePrivacy,
  uploadAvatar,
  getPublicProfile,
  follow,
  unfollow,
  searchUsers,
  suggestedUsers,
  exportData,
  deleteAccount,
};
