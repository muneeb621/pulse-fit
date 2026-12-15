'use strict';

const mongoose = require('mongoose');

const replySchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 1500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Post title is required'], trim: true, maxlength: 140 },
    body: { type: String, required: [true, 'Post body is required'], trim: true, maxlength: 5000 },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 24 }],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    replies: { type: [replySchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

postSchema.virtual('likeCount').get(function () {
  return this.likes ? this.likes.length : 0;
});

postSchema.virtual('replyCount').get(function () {
  return this.replies ? this.replies.length : 0;
});

postSchema.index({ createdAt: -1 });
postSchema.index({ title: 'text', body: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);
