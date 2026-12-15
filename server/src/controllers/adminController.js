'use strict';

const { User, Workout, NutritionEntry, Feedback, Post } = require('../models');
const { ok } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/admin/stats
 * Platform-wide counts and recent activity for the admin console.
 */
const stats = asyncHandler(async (_req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    users,
    workouts,
    meals,
    posts,
    feedbackTotal,
    feedbackByStatus,
    newMembers7d,
    recentUsers,
    recentFeedback,
  ] = await Promise.all([
    User.countDocuments(),
    Workout.countDocuments(),
    NutritionEntry.countDocuments(),
    Post.countDocuments(),
    Feedback.countDocuments(),
    Feedback.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    User.countDocuments({ createdAt: { $gte: since } }),
    User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name username avatar createdAt email')
      .lean(),
    Feedback.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('subject status category name email createdAt user')
      .populate('user', 'name username')
      .lean(),
  ]);

  const feedback = { open: 0, in_progress: 0, resolved: 0 };
  feedbackByStatus.forEach((row) => {
    if (row._id in feedback) feedback[row._id] = row.count;
  });

  return ok(res, {
    totals: { users, workouts, meals, posts, feedback: feedbackTotal },
    feedback,
    newMembers7d,
    recentUsers: recentUsers.map((user) => ({
      id: user._id,
      name: user.name,
      username: user.username,
      avatar: user.avatar || '',
      email: user.email,
      createdAt: user.createdAt,
    })),
    recentFeedback: recentFeedback.map((ticket) => ({
      id: ticket._id,
      subject: ticket.subject,
      status: ticket.status,
      category: ticket.category,
      name: ticket.user?.name || ticket.name,
      email: ticket.email,
      createdAt: ticket.createdAt,
    })),
  });
});

module.exports = { stats };
