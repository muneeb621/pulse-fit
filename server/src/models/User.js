'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const notificationPrefs = new mongoose.Schema(
  {
    workoutReminders: { type: Boolean, default: true },
    mealReminders: { type: Boolean, default: true },
    goalAchievements: { type: Boolean, default: true },
    social: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 60 },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: [/^[a-z0-9_.]+$/, 'Username may only contain letters, numbers, dots and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // Seeded/legacy accounts default to verified; self-registered accounts are
    // created with `isVerified: false` and must confirm a 6-digit email code.
    isVerified: { type: Boolean, default: true },

    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 300 },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
    heightCm: { type: Number, min: 50, max: 260 },
    weightKg: { type: Number, min: 20, max: 400 },
    fitnessGoal: {
      type: String,
      enum: ['lose_weight', 'build_muscle', 'improve_endurance', 'stay_active', 'general_fitness'],
      default: 'general_fitness',
    },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'athlete'],
      default: 'moderate',
    },

    units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
    theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
    notifications: { type: notificationPrefs, default: () => ({}) },
    privacy: {
      profilePublic: { type: Boolean, default: true },
      shareProgress: { type: Boolean, default: false },
    },
    consent: {
      accepted: { type: Boolean, default: false },
      acceptedAt: { type: Date },
    },

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.virtual('followersCount').get(function () {
  return this.followers ? this.followers.length : 0;
});

userSchema.virtual('followingCount').get(function () {
  return this.following ? this.following.length : 0;
});

userSchema.virtual('defaultAvatar').get(function () {
  return `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(this.username || this.name || 'pulse')}`;
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

/** The shape sent to clients. */
userSchema.methods.toPublicJSON = function toPublicJSON(options = {}) {
  const { includePrivate = true } = options;
  const base = {
    id: this._id,
    name: this.name,
    username: this.username,
    avatar: this.avatar || this.defaultAvatar,
    bio: this.bio,
    fitnessGoal: this.fitnessGoal,
    activityLevel: this.activityLevel,
    followersCount: this.followersCount,
    followingCount: this.followingCount,
    createdAt: this.createdAt,
  };
  if (!includePrivate) return base;
  return {
    ...base,
    email: this.email,
    role: this.role,
    isVerified: this.isVerified,
    dateOfBirth: this.dateOfBirth,
    gender: this.gender,
    heightCm: this.heightCm,
    weightKg: this.weightKg,
    units: this.units,
    theme: this.theme,
    notifications: this.notifications,
    privacy: this.privacy,
    consent: this.consent,
    following: this.following,
    lastLoginAt: this.lastLoginAt,
  };
};

userSchema.index({ name: 'text', username: 'text' });

module.exports = mongoose.model('User', userSchema);
