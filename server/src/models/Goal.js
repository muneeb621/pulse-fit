'use strict';

const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Goal title is required'], trim: true, maxlength: 120 },
    type: {
      type: String,
      enum: ['weight', 'strength', 'endurance', 'nutrition', 'habit', 'custom'],
      default: 'custom',
    },
    startValue: { type: Number, default: 0 },
    currentValue: { type: Number, default: 0 },
    targetValue: { type: Number, required: true },
    unit: { type: String, trim: true, maxlength: 20, default: '' },
    deadline: { type: Date },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
    notes: { type: String, maxlength: 500, default: '' },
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

goalSchema.virtual('progressPct').get(function () {
  const start = Number(this.startValue) || 0;
  const target = Number(this.targetValue);
  const current = Number(this.currentValue);
  if (!Number.isFinite(target) || target === start) return current >= target ? 100 : 0;
  const pct = ((current - start) / (target - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
});

goalSchema.virtual('isReached').get(function () {
  const target = Number(this.targetValue);
  const start = Number(this.startValue) || 0;
  const current = Number(this.currentValue);
  return target >= start ? current >= target : current <= target;
});

goalSchema.index({ user: 1, status: 1, deadline: 1 });

module.exports = mongoose.model('Goal', goalSchema);
