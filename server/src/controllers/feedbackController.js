'use strict';

const { Feedback } = require('../models');
const { notify } = require('../services/notificationService');
const { ok, created, getPagination, paginationMeta } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const create = asyncHandler(async (req, res) => {
  const feedback = await Feedback.create({
    user: req.user ? req.user._id : undefined,
    name: req.body.name || (req.user ? req.user.name : ''),
    email: req.body.email || (req.user ? req.user.email : ''),
    category: req.body.category || 'general',
    subject: req.body.subject,
    message: req.body.message,
  });

  if (req.user) {
    await notify({
      user: req.user._id,
      type: 'system',
      title: 'We received your message',
      message: `Our team will get back to you about “${feedback.subject}”.`,
      link: '/support',
    });
  }

  return created(res, { feedback });
});

const mine = asyncHandler(async (req, res) => {
  const items = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  return ok(res, { items });
});

const adminList = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20, 100);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;

  const q = String(req.query.q || '').trim();
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ subject: rx }, { message: rx }, { name: rx }, { email: rx }];
  }

  const [items, total, statusCounts] = await Promise.all([
    Feedback.find(filter).populate('user', 'name username avatar').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Feedback.countDocuments(filter),
    Feedback.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const counts = { open: 0, in_progress: 0, resolved: 0 };
  statusCounts.forEach((row) => {
    if (row._id in counts) counts[row._id] = row.count;
  });

  return ok(res, { items, counts }, paginationMeta(total, page, limit));
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['open', 'in_progress', 'resolved'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }
  const feedback = await Feedback.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true });
  if (!feedback) throw new AppError('Ticket not found', 404);
  return ok(res, { feedback });
});

const reply = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) throw new AppError('Ticket not found', 404);

  feedback.replies.push({
    author: req.user._id,
    name: req.user.name,
    message: req.body.message,
  });
  if (feedback.status === 'open') feedback.status = 'in_progress';
  await feedback.save();

  if (feedback.user) {
    await notify({
      user: feedback.user,
      type: 'system',
      title: 'Support replied to your ticket',
      message: feedback.subject,
      link: '/support',
    });
  }

  return ok(res, { feedback });
});

module.exports = { create, mine, adminList, updateStatus, reply };
