'use strict';

const mongoose = require('mongoose');
const { Post } = require('../models');
const { notify } = require('../services/notificationService');
const { ok, created, getPagination, paginationMeta } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const AUTHOR_FIELDS = 'name username avatar';

function fallbackAvatar(username) {
  return `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(username || 'pulse')}`;
}

function serializePost(post, userId) {
  const obj = post.toObject ? post.toObject() : { ...post };
  const author = obj.author && obj.author._id ? obj.author : null;
  return {
    id: obj._id,
    title: obj.title,
    body: obj.body,
    tags: obj.tags,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    author: author
      ? {
          id: author._id,
          name: author.name,
          username: author.username,
          avatar: author.avatar || fallbackAvatar(author.username),
        }
      : null,
    likes: (obj.likes || []).map(String),
    likeCount: (obj.likes || []).length,
    likedByMe: (obj.likes || []).some((id) => String(id) === String(userId)),
    replyCount: (obj.replies || []).length,
    replies: (obj.replies || []).map((r) => {
      const ra = r.author && r.author._id ? r.author : null;
      return {
        id: r._id,
        body: r.body,
        createdAt: r.createdAt,
        author: ra
          ? {
              id: ra._id,
              name: ra.name,
              username: ra.username,
              avatar: ra.avatar || fallbackAvatar(ra.username),
            }
          : { id: r.author, name: 'Member', username: 'member', avatar: fallbackAvatar('member') },
      };
    }),
  };
}

const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10, 30);
  const { q, tag, sort } = req.query;

  const match = {};
  if (tag) match.tags = String(tag).toLowerCase();
  if (req.query.author && mongoose.isValidObjectId(req.query.author)) {
    match.author = new mongoose.Types.ObjectId(req.query.author);
  }
  if (q && String(q).trim()) {
    const escaped = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    match.$or = [{ title: regex }, { body: regex }, { tags: regex }];
  }

  let posts;
  let total;
  if (sort === 'popular') {
    const result = await Post.aggregate([
      { $match: match },
      { $addFields: { likeCount: { $size: '$likes' }, replyCount: { $size: '$replies' } } },
      { $sort: { likeCount: -1, replyCount: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);
    total = await Post.countDocuments(match);
    posts = await Post.populate(result, [
      { path: 'author', select: AUTHOR_FIELDS },
      { path: 'replies.author', select: AUTHOR_FIELDS },
    ]);
  } else {
    const [docs, count] = await Promise.all([
      Post.find(match)
        .populate('author', AUTHOR_FIELDS)
        .populate('replies.author', AUTHOR_FIELDS)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(match),
    ]);
    posts = docs;
    total = count;
  }

  const items = posts.map((p) => serializePost(p, req.user._id));
  return ok(res, { items }, paginationMeta(total, page, limit));
});

const getOne = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('author', AUTHOR_FIELDS)
    .populate('replies.author', AUTHOR_FIELDS);
  if (!post) throw new AppError('Post not found', 404);
  return ok(res, { post: serializePost(post, req.user._id) });
});

const create = asyncHandler(async (req, res) => {
  const tags = Array.isArray(req.body.tags)
    ? [...new Set(req.body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 6)
    : [];

  const post = await Post.create({
    author: req.user._id,
    title: req.body.title,
    body: req.body.body,
    tags,
  });

  await post.populate('author', AUTHOR_FIELDS);
  return created(res, { post: serializePost(post, req.user._id) });
});

const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);

  const liked = post.likes.some((id) => String(id) === String(req.user._id));
  if (liked) post.likes.pull(req.user._id);
  else post.likes.push(req.user._id);
  await post.save();

  if (!liked && String(post.author) !== String(req.user._id)) {
    await notify({
      user: post.author,
      type: 'like',
      title: 'New like',
      message: `${req.user.name} liked your post “${post.title}”.`,
      link: `/community/${post._id}`,
    });
  }

  return ok(res, { liked: !liked, likeCount: post.likes.length });
});

const addReply = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);

  post.replies.push({ author: req.user._id, body: req.body.body });
  await post.save();

  if (String(post.author) !== String(req.user._id)) {
    await notify({
      user: post.author,
      type: 'reply',
      title: 'New reply',
      message: `${req.user.name} replied to “${post.title}”.`,
      link: `/community/${post._id}`,
    });
  }

  const saved = await Post.findById(post._id)
    .populate('author', AUTHOR_FIELDS)
    .populate('replies.author', AUTHOR_FIELDS);
  return created(res, { post: serializePost(saved, req.user._id) });
});

const remove = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);
  if (String(post.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You can only delete your own posts.', 403);
  }
  await post.deleteOne();
  return ok(res, { message: 'Post deleted' });
});

const removeReply = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);
  const reply = post.replies.id(req.params.replyId);
  if (!reply) throw new AppError('Reply not found', 404);

  const isPostAuthor = String(post.author) === String(req.user._id);
  const isReplyAuthor = String(reply.author) === String(req.user._id);
  if (!isPostAuthor && !isReplyAuthor && req.user.role !== 'admin') {
    throw new AppError('You cannot delete this reply.', 403);
  }

  reply.deleteOne();
  await post.save();
  return ok(res, { message: 'Reply deleted' });
});

module.exports = { list, getOne, create, toggleLike, addReply, remove, removeReply };
