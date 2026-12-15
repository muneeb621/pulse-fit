'use strict';

const mongoose = require('mongoose');

const nutritionEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true }, // normalised to UTC midnight
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack'],
      required: true,
    },
    foodName: { type: String, required: [true, 'Food name is required'], trim: true, maxlength: 120 },
    quantity: { type: Number, min: 0.01, max: 1000, default: 1 },
    servingSize: { type: String, trim: true, maxlength: 40, default: 'serving' },
    calories: { type: Number, min: 0, max: 10000, default: 0 },
    protein: { type: Number, min: 0, max: 1000, default: 0 },
    carbs: { type: Number, min: 0, max: 1000, default: 0 },
    fat: { type: Number, min: 0, max: 1000, default: 0 },
    notes: { type: String, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

nutritionEntrySchema.index({ user: 1, date: -1 });
nutritionEntrySchema.index({ user: 1, date: 1, mealType: 1 });
nutritionEntrySchema.index({ foodName: 'text' });

module.exports = mongoose.model('NutritionEntry', nutritionEntrySchema);
