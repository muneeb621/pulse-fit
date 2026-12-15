'use strict';

const mongoose = require('mongoose');

const measurementsSchema = new mongoose.Schema(
  {
    chest: { type: Number, min: 0, max: 300 },
    waist: { type: Number, min: 0, max: 300 },
    hips: { type: Number, min: 0, max: 300 },
    arms: { type: Number, min: 0, max: 200 },
    thighs: { type: Number, min: 0, max: 200 },
    shoulders: { type: Number, min: 0, max: 200 },
    neck: { type: Number, min: 0, max: 120 },
  },
  { _id: false }
);

const performanceSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    value: { type: Number, required: true },
    unit: { type: String, trim: true, maxlength: 20, default: 'kg' },
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, default: Date.now },
    weightKg: { type: Number, min: 20, max: 400 },
    bodyFatPct: { type: Number, min: 0, max: 70 },
    restingHeartRate: { type: Number, min: 25, max: 220 },
    measurements: { type: measurementsSchema, default: () => ({}) },
    performance: { type: [performanceSchema], default: [] },
    mood: { type: String, enum: ['great', 'good', 'okay', 'tired', 'stressed'], default: 'good' },
    notes: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Progress', progressSchema);
