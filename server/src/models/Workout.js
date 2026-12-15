'use strict';

const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Exercise name is required'], trim: true, maxlength: 80 },
    muscleGroup: { type: String, trim: true, maxlength: 40, default: '' },
    sets: { type: Number, min: 0, max: 100, default: 0 },
    reps: { type: Number, min: 0, max: 1000, default: 0 },
    weight: { type: Number, min: 0, max: 2000, default: 0 }, // kg
    distanceKm: { type: Number, min: 0, max: 500, default: 0 },
    durationMin: { type: Number, min: 0, max: 1440, default: 0 },
    notes: { type: String, maxlength: 300, default: '' },
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Workout title is required'], trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ['strength', 'cardio', 'hiit', 'mobility', 'sports', 'other'],
      default: 'strength',
      index: true,
    },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 24 }],
    notes: { type: String, maxlength: 2000, default: '' },
    durationMin: { type: Number, min: 0, max: 1440, default: 0 },
    caloriesBurned: { type: Number, min: 0, max: 10000, default: 0 },
    performedAt: { type: Date, default: Date.now },
    completed: { type: Boolean, default: true },
    favorite: { type: Boolean, default: false },
    exercises: { type: [exerciseSchema], default: [] },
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

workoutSchema.virtual('volume').get(function () {
  if (!this.exercises || !this.exercises.length) return 0;
  return this.exercises.reduce((sum, e) => sum + (e.sets || 0) * (e.reps || 0) * (e.weight || 0), 0);
});

workoutSchema.index({ user: 1, performedAt: -1 });
workoutSchema.index({ user: 1, category: 1 });
workoutSchema.index({ title: 'text', notes: 'text', 'exercises.name': 'text' });

module.exports = mongoose.model('Workout', workoutSchema);
