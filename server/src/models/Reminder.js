'use strict';

const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Reminder title is required'], trim: true, maxlength: 100 },
    type: { type: String, enum: ['workout', 'meal', 'water', 'goal', 'custom'], default: 'custom' },
    time: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:mm'],
    },
    daysOfWeek: {
      type: [{ type: Number, min: 0, max: 6 }],
      default: [0, 1, 2, 3, 4, 5, 6],
    },
    enabled: { type: Boolean, default: true },
    notes: { type: String, maxlength: 200, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
