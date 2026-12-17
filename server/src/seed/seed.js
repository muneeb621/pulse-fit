'use strict';

/**
 * PulseFit demo seed - a clean, professional dataset.
 *
 * Usage: npm run seed
 *
 * Primary demo: demo@pulsefit.app / Demo@1234   (display name: Rylen)
 * Admin:        admin@pulsefit.app / Admin@1234 (Team Rylen shared account)
 * All member demo accounts share the password Demo@1234.
 * Every seeded account is pre-verified.
 *
 * WARNING: this script clears every application collection before seeding.
 */

const { connectDB, disconnectDB } = require('../config/db');
const logger = require('../config/logger');
const {
  Otp,
  User,
  Workout,
  NutritionEntry,
  WaterLog,
  Progress,
  Goal,
  Notification,
  Reminder,
  Feedback,
  Post,
} = require('../models');
const { startOfToday, addDays } = require('../utils/date');

// ─────────────────────────────────────────────────────────────────────────────
// Deterministic randomness
// ─────────────────────────────────────────────────────────────────────────────
let seed = 20261211;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const round1 = (n) => Math.round(n * 10) / 10;
const img = (id) => `https://images.unsplash.com/${id}?w=400&q=80&auto=format&fit=crop`;

const now = new Date();
const today = startOfToday();
const MEMBER_PASSWORD = 'Demo@1234';

// ─────────────────────────────────────────────────────────────────────────────
// People
// ─────────────────────────────────────────────────────────────────────────────
const PEOPLE = [
  {
    key: 'demo',
    name: 'Rylen',
    username: 'demo',
    email: 'demo@pulsefit.app',
    avatar: img('photo-1500648767791-00dcc994a43e'),
    bio: 'Hybrid athlete chasing a 100 kg bench and a sub-25 5K — logging every session, meal and check-in so the next block is sharper than the last.',
    dateOfBirth: '1996-04-18',
    gender: 'male',
    heightCm: 180,
    weightKg: 80.2,
    fitnessGoal: 'build_muscle',
    activityLevel: 'active',
    theme: 'dark',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 420,
    lastLoginDaysAgo: 0,
  },
  {
    key: 'maya',
    name: 'Maya Lin',
    username: 'maya',
    email: 'maya@pulsefit.app',
    avatar: img('photo-1494790108377-be9c29b29330'),
    bio: 'Yoga teacher and half-marathoner. Mobility is strength, and consistency beats intensity.',
    dateOfBirth: '1993-09-02',
    gender: 'female',
    heightCm: 168,
    weightKg: 60,
    fitnessGoal: 'improve_endurance',
    activityLevel: 'active',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 330,
    lastLoginDaysAgo: 1,
  },
  {
    key: 'jordan',
    name: 'Jordan Blake',
    username: 'jordan',
    email: 'jordan@pulsefit.app',
    avatar: img('photo-1506794778202-cad84cf45f1d'),
    bio: 'Powerlifter and coach. 500 kg club in sight. Ask me about autoregulated programming.',
    dateOfBirth: '1990-01-25',
    gender: 'male',
    heightCm: 183,
    weightKg: 92,
    fitnessGoal: 'build_muscle',
    activityLevel: 'athlete',
    privacy: { profilePublic: true, shareProgress: false },
    joinedDaysAgo: 380,
    lastLoginDaysAgo: 2,
  },
  {
    key: 'sofia',
    name: 'Sofia Reyes',
    username: 'sofia',
    email: 'sofia@pulsefit.app',
    avatar: img('photo-1534528741775-53994a69daeb'),
    bio: 'Trail runner, dog mum, always outside. Happiest on a climb with good company.',
    dateOfBirth: '1998-06-11',
    gender: 'female',
    heightCm: 165,
    weightKg: 57,
    fitnessGoal: 'improve_endurance',
    activityLevel: 'active',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 260,
    lastLoginDaysAgo: 1,
  },
  {
    key: 'marcus',
    name: 'Marcus Johnson',
    username: 'marcus',
    email: 'marcus@pulsefit.app',
    avatar: img('photo-1507003211169-0a1dd7228f2d'),
    bio: 'Hybrid athlete balancing barbells and 10K splits. Engineer by trade, competitor by nature.',
    dateOfBirth: '1991-11-07',
    gender: 'male',
    heightCm: 186,
    weightKg: 88,
    fitnessGoal: 'general_fitness',
    activityLevel: 'athlete',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 210,
    lastLoginDaysAgo: 0,
  },
  {
    key: 'priya',
    name: 'Priya Nair',
    username: 'priya',
    email: 'priya@pulsefit.app',
    avatar: img('photo-1573496359142-b8d87734a5a2'),
    bio: 'Running coach and 3:12 marathoner. I help everyday athletes fall in love with easy miles.',
    dateOfBirth: '1994-03-16',
    gender: 'female',
    heightCm: 163,
    weightKg: 55,
    fitnessGoal: 'improve_endurance',
    activityLevel: 'athlete',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 170,
    lastLoginDaysAgo: 0,
  },
  {
    key: 'elena',
    name: 'Elena Rossi',
    username: 'elena',
    email: 'elena@pulsefit.app',
    avatar: img('photo-1524504388940-b1c1722653e1'),
    bio: 'Pilates instructor and mobility nerd. Strong doesn’t have to mean stiff.',
    dateOfBirth: '1995-08-22',
    gender: 'female',
    heightCm: 170,
    weightKg: 58,
    fitnessGoal: 'stay_active',
    activityLevel: 'active',
    privacy: { profilePublic: true, shareProgress: true },
    joinedDaysAgo: 140,
    lastLoginDaysAgo: 3,
  },
  {
    key: 'daniel',
    name: 'Daniel Kim',
    username: 'daniel',
    email: 'daniel@pulsefit.app',
    avatar: img('photo-1519085360753-af0119f7cbe7'),
    bio: 'Calisthenics and boxing. Learning to move well before moving heavy.',
    dateOfBirth: '1997-12-04',
    gender: 'male',
    heightCm: 176,
    weightKg: 74,
    fitnessGoal: 'build_muscle',
    activityLevel: 'active',
    privacy: { profilePublic: true, shareProgress: false },
    joinedDaysAgo: 95,
    lastLoginDaysAgo: 2,
  },
];

const ADMIN = {
  key: 'admin',
  name: 'Team Rylen',
  username: 'teamrylen',
  email: 'admin@pulsefit.app',
  password: 'Admin@1234',
  avatar: img('photo-1522071820081-009f0129c71c'),
  bio: 'Shared team account for Team Rylen — product updates, community care, support replies and the occasional training tip.',
  role: 'admin',
  joinedDaysAgo: 500,
  lastLoginDaysAgo: 0,
};

// ─────────────────────────────────────────────────────────────────────────────
// Workout templates
// ─────────────────────────────────────────────────────────────────────────────
const TEMPLATES = {
  push: {
    title: 'Push Day — Chest & Shoulders',
    category: 'strength',
    tags: ['push', 'chest', 'shoulders'],
    exercises: [
      { name: 'Barbell Bench Press', muscleGroup: 'Chest', sets: 4, reps: 8, weight: 72 },
      { name: 'Incline Dumbbell Press', muscleGroup: 'Chest', sets: 3, reps: 10, weight: 26 },
      { name: 'Cable Fly', muscleGroup: 'Chest', sets: 3, reps: 12, weight: 15 },
      { name: 'Seated Shoulder Press', muscleGroup: 'Shoulders', sets: 4, reps: 8, weight: 42 },
      { name: 'Triceps Rope Pushdown', muscleGroup: 'Triceps', sets: 3, reps: 12, weight: 25 },
    ],
  },
  pull: {
    title: 'Pull Day — Back & Biceps',
    category: 'strength',
    tags: ['pull', 'back', 'biceps'],
    exercises: [
      { name: 'Deadlift', muscleGroup: 'Back', sets: 4, reps: 5, weight: 110 },
      { name: 'Lat Pulldown', muscleGroup: 'Back', sets: 4, reps: 10, weight: 55 },
      { name: 'Barbell Row', muscleGroup: 'Back', sets: 4, reps: 8, weight: 62 },
      { name: 'Face Pull', muscleGroup: 'Rear Delts', sets: 3, reps: 15, weight: 20 },
      { name: 'Dumbbell Curl', muscleGroup: 'Biceps', sets: 3, reps: 12, weight: 14 },
    ],
  },
  legs: {
    title: 'Leg Day — Quads & Posterior Chain',
    category: 'strength',
    tags: ['legs', 'squat'],
    exercises: [
      { name: 'Back Squat', muscleGroup: 'Quads', sets: 5, reps: 5, weight: 95 },
      { name: 'Romanian Deadlift', muscleGroup: 'Hamstrings', sets: 4, reps: 8, weight: 75 },
      { name: 'Leg Press', muscleGroup: 'Quads', sets: 4, reps: 10, weight: 150 },
      { name: 'Walking Lunges', muscleGroup: 'Quads', sets: 3, reps: 12, weight: 16 },
      { name: 'Standing Calf Raise', muscleGroup: 'Calves', sets: 4, reps: 15, weight: 60 },
    ],
  },
  upper: {
    title: 'Upper Body Strength',
    category: 'strength',
    tags: ['upper', 'strength'],
    exercises: [
      { name: 'Overhead Press', muscleGroup: 'Shoulders', sets: 4, reps: 6, weight: 47 },
      { name: 'Pull-Up', muscleGroup: 'Back', sets: 4, reps: 8, weight: 0 },
      { name: 'Incline Bench Press', muscleGroup: 'Chest', sets: 4, reps: 8, weight: 58 },
      { name: 'Seated Cable Row', muscleGroup: 'Back', sets: 4, reps: 10, weight: 52 },
      { name: 'Lateral Raise', muscleGroup: 'Shoulders', sets: 3, reps: 15, weight: 10 },
    ],
  },
  fullbody: {
    title: 'Full-Body Strength',
    category: 'strength',
    tags: ['fullbody', 'strength'],
    exercises: [
      { name: 'Trap-Bar Deadlift', muscleGroup: 'Back', sets: 4, reps: 6, weight: 120 },
      { name: 'Dumbbell Bench Press', muscleGroup: 'Chest', sets: 3, reps: 10, weight: 30 },
      { name: 'Goblet Squat', muscleGroup: 'Quads', sets: 3, reps: 12, weight: 28 },
      { name: 'Chin-Up', muscleGroup: 'Back', sets: 3, reps: 8, weight: 0 },
      { name: 'Farmer Carry', muscleGroup: 'Grip', sets: 3, reps: 40, weight: 32 },
    ],
  },
  hiit: {
    title: '20-Minute HIIT Circuit',
    category: 'hiit',
    tags: ['hiit', 'conditioning'],
    exercises: [
      { name: 'Burpees', sets: 4, reps: 12, weight: 0 },
      { name: 'Kettlebell Swing', sets: 4, reps: 20, weight: 24 },
      { name: 'Box Jump', sets: 4, reps: 10, weight: 0 },
      { name: 'Mountain Climbers', sets: 4, reps: 30, weight: 0 },
    ],
  },
  crossfit: {
    title: 'CrossFit Metcon — Engine Room',
    category: 'hiit',
    tags: ['crossfit', 'conditioning'],
    exercises: [
      { name: 'Row', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, distanceKm: 1, durationMin: 5 },
      { name: 'Wall Ball', sets: 4, reps: 15, weight: 9 },
      { name: 'Box Jump', sets: 4, reps: 10, weight: 0 },
      { name: 'Kettlebell Swing', sets: 4, reps: 15, weight: 24 },
    ],
  },
  boxing: {
    title: 'Boxing Conditioning — 12 Rounds',
    category: 'hiit',
    tags: ['boxing', 'conditioning'],
    exercises: [
      { name: 'Heavy Bag Rounds', sets: 6, reps: 0, weight: 0, durationMin: 3 },
      { name: 'Shadow Boxing', sets: 3, reps: 0, weight: 0, durationMin: 3 },
      { name: 'Jump Rope', sets: 3, reps: 0, weight: 0, durationMin: 2 },
    ],
  },
  calisthenics: {
    title: 'Calisthenics Push & Pull',
    category: 'strength',
    tags: ['calisthenics', 'bodyweight'],
    exercises: [
      { name: 'Pull-Up', muscleGroup: 'Back', sets: 4, reps: 8, weight: 0 },
      { name: 'Ring Dip', muscleGroup: 'Chest', sets: 4, reps: 8, weight: 0 },
      { name: 'Pike Push-Up', muscleGroup: 'Shoulders', sets: 3, reps: 10, weight: 0 },
      { name: 'Tuck Front Lever', muscleGroup: 'Core', sets: 3, reps: 8, weight: 0 },
      { name: 'Hollow Body Hold', muscleGroup: 'Core', sets: 3, reps: 30, weight: 0 },
    ],
  },
  tempoRun: {
    title: 'Tempo Run — Controlled Threshold',
    category: 'cardio',
    tags: ['run', 'tempo', 'endurance'],
    exercises: [{ name: 'Tempo Run', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, distanceKm: 6.2, durationMin: 32 }],
  },
  intervals: {
    title: 'Track Intervals — 6 x 1 km',
    category: 'cardio',
    tags: ['run', 'intervals', 'speed'],
    exercises: [{ name: '1 km Repeats', muscleGroup: 'Full Body', sets: 6, reps: 1, weight: 0, distanceKm: 6, durationMin: 38 }],
  },
  longRun: {
    title: 'Long Run — Aerobic Base',
    category: 'cardio',
    tags: ['run', 'long', 'endurance'],
    exercises: [{ name: 'Long Run', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, distanceKm: 14, durationMin: 78 }],
  },
  recoveryRun: {
    title: 'Recovery Run — Easy Effort',
    category: 'cardio',
    tags: ['run', 'recovery', 'easy'],
    exercises: [{ name: 'Easy Run', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, distanceKm: 5, durationMin: 32 }],
  },
  trailRun: {
    title: 'Trail Run — Hills & Flow',
    category: 'cardio',
    tags: ['run', 'trail', 'outdoors'],
    exercises: [{ name: 'Trail Run', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, distanceKm: 10, durationMin: 66 }],
  },
  row: {
    title: 'Rowing Intervals — 5 x 500 m',
    category: 'cardio',
    tags: ['row', 'conditioning'],
    exercises: [{ name: '500 m Repeats', muscleGroup: 'Full Body', sets: 5, reps: 1, weight: 0, distanceKm: 2.5, durationMin: 24 }],
  },
  cycling: {
    title: 'Weekend Ride — Endurance',
    category: 'cardio',
    tags: ['cycling', 'endurance'],
    exercises: [{ name: 'Road Cycling', muscleGroup: 'Legs', sets: 1, reps: 0, weight: 0, distanceKm: 42, durationMin: 95 }],
  },
  swimming: {
    title: 'Pool Session — Technique & Aerobic',
    category: 'cardio',
    tags: ['swim', 'endurance'],
    exercises: [{ name: 'Freestyle Sets', muscleGroup: 'Full Body', sets: 8, reps: 100, weight: 0, distanceKm: 0.8, durationMin: 40 }],
  },
  yoga: {
    title: 'Vinyasa Flow — 45 Minutes',
    category: 'mobility',
    tags: ['yoga', 'mobility', 'recovery'],
    exercises: [
      { name: 'Sun Salutations', sets: 5, reps: 1, weight: 0, durationMin: 10 },
      { name: 'Warrior Sequence', sets: 3, reps: 1, weight: 0, durationMin: 15 },
      { name: 'Balance & Core', sets: 3, reps: 1, weight: 0, durationMin: 12 },
      { name: 'Savasana', sets: 1, reps: 1, weight: 0, durationMin: 8 },
    ],
  },
  pilates: {
    title: 'Reformer Pilates — Core & Glutes',
    category: 'mobility',
    tags: ['pilates', 'core', 'mobility'],
    exercises: [
      { name: 'Footwork Series', sets: 3, reps: 10, weight: 0 },
      { name: 'Long Stretch', sets: 3, reps: 8, weight: 0 },
      { name: 'Side-Lying Series', sets: 3, reps: 12, weight: 0 },
      { name: 'Short Box', sets: 3, reps: 10, weight: 0 },
    ],
  },
  mobility: {
    title: 'Full-Body Mobility Flow',
    category: 'mobility',
    tags: ['mobility', 'recovery'],
    exercises: [
      { name: 'World’s Greatest Stretch', sets: 2, reps: 8, weight: 0 },
      { name: '90/90 Hip Switch', sets: 2, reps: 10, weight: 0 },
      { name: 'Thoracic Rotation', sets: 2, reps: 12, weight: 0 },
      { name: 'Cat-Cow Flow', sets: 2, reps: 15, weight: 0 },
    ],
  },
  walk: {
    title: 'Recovery Walk — Zone 1',
    category: 'other',
    tags: ['walk', 'recovery', 'steps'],
    exercises: [{ name: 'Brisk Walk', sets: 1, reps: 0, weight: 0, distanceKm: 5, durationMin: 55 }],
  },
  football: {
    title: '5-a-side Football',
    category: 'sports',
    tags: ['football', 'team'],
    exercises: [{ name: 'Match Play', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, durationMin: 60 }],
  },
  basketball: {
    title: 'Pickup Basketball',
    category: 'sports',
    tags: ['basketball', 'team'],
    exercises: [{ name: 'Full-Court Play', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, durationMin: 75 }],
  },
  tennis: {
    title: 'Tennis Singles Match',
    category: 'sports',
    tags: ['tennis', 'sport'],
    exercises: [{ name: 'Match Play', muscleGroup: 'Full Body', sets: 1, reps: 0, weight: 0, durationMin: 80 }],
  },
};

const PERSONAS = {
  demo: {
    days: 30,
    restChance: 0.24,
    strength: 1,
    plan: ['push', 'pull', 'legs', 'upper', 'hiit', 'tempoRun', 'mobility', 'fullbody', 'basketball'],
    latestNote: 'Felt strong today — added a rep on the top set.',
  },
  maya: {
    days: 21,
    restChance: 0.2,
    strength: 0.55,
    plan: ['yoga', 'tempoRun', 'pilates', 'mobility', 'longRun', 'recoveryRun', 'yoga'],
    latestNote: 'Easy 8K with nose breathing the whole way.',
  },
  jordan: {
    days: 24,
    restChance: 0.22,
    strength: 1.38,
    plan: ['push', 'pull', 'legs', 'upper', 'fullbody', 'pull', 'legs'],
    latestNote: 'Top set moved fast. 240 kg deadlift is close.',
  },
  sofia: {
    days: 23,
    restChance: 0.18,
    strength: 0.6,
    plan: ['trailRun', 'mobility', 'longRun', 'tempoRun', 'yoga', 'intervals', 'trailRun'],
    latestNote: 'Climbed 850 m and felt strong on the descents.',
  },
  marcus: {
    days: 21,
    restChance: 0.2,
    strength: 1.15,
    plan: ['crossfit', 'push', 'pull', 'row', 'hiit', 'legs', 'boxing'],
    latestNote: 'Held 2:05/500 m on the row intervals.',
  },
  priya: {
    days: 20,
    restChance: 0.16,
    strength: 0.62,
    plan: ['tempoRun', 'intervals', 'recoveryRun', 'longRun', 'mobility', 'yoga', 'tempoRun'],
    latestNote: '6 x 1 km at 4:05, controlled throughout.',
  },
  elena: {
    days: 18,
    restChance: 0.22,
    strength: 0.5,
    plan: ['pilates', 'yoga', 'mobility', 'walk', 'pilates', 'yoga', 'mobility'],
    latestNote: 'Front splits are getting closer — hips feeling open.',
  },
  daniel: {
    days: 19,
    restChance: 0.2,
    strength: 0.95,
    plan: ['calisthenics', 'boxing', 'hiit', 'pull', 'push', 'mobility', 'calisthenics'],
    latestNote: 'First clean muscle-up negative. Progress.',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Nutrition
// ─────────────────────────────────────────────────────────────────────────────
const FOODS = {
  breakfast: [
    { foodName: 'Oats with berries', servingSize: '80 g dry', calories: 320, protein: 11, carbs: 56, fat: 7 },
    { foodName: 'Scrambled eggs', servingSize: '3 eggs', calories: 215, protein: 19, carbs: 2, fat: 15 },
    { foodName: 'Greek yogurt', servingSize: '200 g', calories: 130, protein: 20, carbs: 8, fat: 1 },
    { foodName: 'Banana', servingSize: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0 },
    { foodName: 'Black coffee', servingSize: '1 cup', calories: 5, protein: 0, carbs: 1, fat: 0 },
    { foodName: 'Avocado toast', servingSize: '2 slices', calories: 290, protein: 9, carbs: 30, fat: 16 },
  ],
  lunch: [
    { foodName: 'Grilled chicken breast', servingSize: '180 g', calories: 297, protein: 56, carbs: 0, fat: 6 },
    { foodName: 'Brown rice', servingSize: '200 g cooked', calories: 224, protein: 5, carbs: 46, fat: 2 },
    { foodName: 'Mixed salad with olive oil', servingSize: '1 bowl', calories: 180, protein: 3, carbs: 9, fat: 15 },
    { foodName: 'Avocado', servingSize: 'half', calories: 120, protein: 1, carbs: 6, fat: 11 },
    { foodName: 'Turkey wrap', servingSize: '1 wrap', calories: 410, protein: 32, carbs: 42, fat: 12 },
    { foodName: 'Quinoa bowl', servingSize: '1 bowl', calories: 380, protein: 14, carbs: 58, fat: 10 },
  ],
  dinner: [
    { foodName: 'Baked salmon', servingSize: '180 g', calories: 374, protein: 36, carbs: 0, fat: 24 },
    { foodName: 'Sweet potato', servingSize: '200 g', calories: 180, protein: 3, carbs: 41, fat: 0 },
    { foodName: 'Steamed broccoli', servingSize: '150 g', calories: 51, protein: 4, carbs: 10, fat: 1 },
    { foodName: 'Lean beef stir-fry', servingSize: '1 plate', calories: 420, protein: 38, carbs: 30, fat: 16 },
    { foodName: 'Chicken thigh traybake', servingSize: '1 plate', calories: 460, protein: 42, carbs: 28, fat: 18 },
    { foodName: 'Tofu curry', servingSize: '1 bowl', calories: 390, protein: 22, carbs: 34, fat: 18 },
  ],
  snack: [
    { foodName: 'Whey protein shake', servingSize: '1 scoop', calories: 120, protein: 24, carbs: 3, fat: 2 },
    { foodName: 'Almonds', servingSize: '30 g', calories: 174, protein: 6, carbs: 6, fat: 15 },
    { foodName: 'Protein bar', servingSize: '1 bar', calories: 200, protein: 20, carbs: 20, fat: 6 },
    { foodName: 'Apple', servingSize: '1 medium', calories: 95, protein: 0, carbs: 25, fat: 0 },
    { foodName: 'Cottage cheese', servingSize: '150 g', calories: 120, protein: 17, carbs: 5, fat: 4 },
    { foodName: 'Rice cakes with peanut butter', servingSize: '2 cakes', calories: 190, protein: 7, carbs: 22, fat: 9 },
  ],
};

const NUTRITION_DAYS = {
  demo: 21,
  maya: 14,
  jordan: 14,
  sofia: 12,
  marcus: 10,
  priya: 10,
  elena: 8,
  daniel: 8,
};

// ─────────────────────────────────────────────────────────────────────────────
// Progress, goals, reminders
// ─────────────────────────────────────────────────────────────────────────────
const PROGRESS_CONFIG = {
  demo: {
    weeks: 13,
    startWeight: 84.6,
    endWeight: 80.2,
    startBodyFat: 22.4,
    endBodyFat: 19.7,
    hr: [54, 62],
    measurements: { chest: 102, waist: 84, hips: 99, arms: 35, thighs: 58 },
    performance: [
      { label: 'Bench Press', from: 72, to: 88.4, unit: 'kg' },
      { label: 'Back Squat', from: 95, to: 116.6, unit: 'kg' },
      { label: '5K Run', from: 28.4, to: 26.1, unit: 'min' },
    ],
    note: 'Feeling leaner and stronger. Sleep has been on point.',
  },
  maya: {
    weeks: 10,
    startWeight: 61.8,
    endWeight: 60,
    startBodyFat: 23.5,
    endBodyFat: 21.2,
    hr: [52, 60],
    measurements: { chest: 88, waist: 68, hips: 94, arms: 28, thighs: 54 },
    performance: [
      { label: 'Half Marathon', from: 118, to: 112, unit: 'min' },
      { label: 'Plank Hold', from: 150, to: 225, unit: 'sec' },
    ],
    note: 'Long runs feel easier and my resting heart rate is down.',
  },
  jordan: {
    weeks: 12,
    startWeight: 89.4,
    endWeight: 92,
    startBodyFat: 17.8,
    endBodyFat: 16.1,
    hr: [58, 66],
    measurements: { chest: 112, waist: 88, hips: 102, arms: 40, thighs: 64 },
    performance: [
      { label: 'Deadlift', from: 205, to: 232.5, unit: 'kg' },
      { label: 'Back Squat', from: 165, to: 185, unit: 'kg' },
      { label: 'Bench Press', from: 120, to: 132.5, unit: 'kg' },
    ],
    note: 'Bodyweight climbing slowly while lifts move. Exactly the plan.',
  },
  sofia: {
    weeks: 9,
    startWeight: 58.4,
    endWeight: 57,
    startBodyFat: 22.1,
    endBodyFat: 20.4,
    hr: [50, 58],
    measurements: { chest: 86, waist: 66, hips: 92, arms: 27, thighs: 53 },
    performance: [
      { label: '10K Trail', from: 58, to: 52.5, unit: 'min' },
      { label: 'Vertical Gain', from: 450, to: 850, unit: 'm' },
    ],
    note: 'Legs feel strong on climbs, descending confidence is back.',
  },
  marcus: {
    weeks: 10,
    startWeight: 86.2,
    endWeight: 88,
    startBodyFat: 19.2,
    endBodyFat: 17.8,
    hr: [56, 64],
    measurements: { chest: 108, waist: 84, hips: 100, arms: 37, thighs: 61 },
    performance: [
      { label: '10K Run', from: 43.5, to: 40.2, unit: 'min' },
      { label: 'Clean & Jerk', from: 95, to: 110, unit: 'kg' },
    ],
    note: 'Hybrid block is working — engine and strength both moving.',
  },
  priya: {
    weeks: 8,
    startWeight: 56.2,
    endWeight: 55,
    startBodyFat: 20.8,
    endBodyFat: 19.3,
    hr: [48, 56],
    measurements: { chest: 84, waist: 64, hips: 90, arms: 26, thighs: 52 },
    performance: [
      { label: '5K Run', from: 22.2, to: 20.6, unit: 'min' },
      { label: 'Marathon', from: 196, to: 192, unit: 'min' },
    ],
    note: 'Easy volume up, pace at threshold feels smoother.',
  },
  elena: {
    weeks: 8,
    startWeight: 58.8,
    endWeight: 58,
    startBodyFat: 24.2,
    endBodyFat: 22.8,
    hr: [58, 66],
    measurements: { chest: 86, waist: 66, hips: 93, arms: 27, thighs: 53 },
    performance: [
      { label: 'Front Split', from: 18, to: 6, unit: 'cm' },
      { label: 'Plank Hold', from: 120, to: 180, unit: 'sec' },
    ],
    note: 'Hips are opening up and my back feels much better.',
  },
  daniel: {
    weeks: 7,
    startWeight: 72.6,
    endWeight: 74,
    startBodyFat: 16.4,
    endBodyFat: 15.2,
    hr: [56, 64],
    measurements: { chest: 98, waist: 78, hips: 94, arms: 33, thighs: 55 },
    performance: [
      { label: 'Strict Pull-Ups', from: 8, to: 13, unit: 'reps' },
      { label: 'Muscle-Up Negatives', from: 0, to: 4, unit: 'reps' },
    ],
    note: 'Calisthenics volume is up and elbows feel healthy.',
  },
};

const GOALS = {
  demo: [
    { title: 'Bench press 100 kg', type: 'strength', startValue: 72, currentValue: 88.4, targetValue: 100, unit: 'kg', days: 60, notes: 'Estimated 1RM from a top set of 8 at 72 kg.' },
    { title: 'Run 5K under 25 minutes', type: 'endurance', startValue: 28.4, currentValue: 26.1, targetValue: 25, unit: 'min', days: 45 },
    { title: 'Reach 78 kg bodyweight', type: 'weight', startValue: 84.6, currentValue: 80.2, targetValue: 78, unit: 'kg', days: 90 },
    { title: 'Train 16 sessions this month', type: 'habit', startValue: 0, currentValue: 13, targetValue: 16, unit: 'sessions', days: 12 },
    { title: 'Hit 10,000 steps daily for 30 days', type: 'habit', startValue: 0, currentValue: 30, targetValue: 30, unit: 'days', days: -2, status: 'completed', notes: '30-day step streak complete.' },
  ],
  maya: [
    { title: 'Run a sub-1:50 half marathon', type: 'endurance', startValue: 118, currentValue: 112, targetValue: 110, unit: 'min', days: 75 },
    { title: 'Hold a 4-minute plank', type: 'habit', startValue: 150, currentValue: 225, targetValue: 240, unit: 'sec', days: 30 },
    { title: 'Practice 20 yoga sessions this month', type: 'habit', startValue: 0, currentValue: 14, targetValue: 20, unit: 'sessions', days: 10 },
    { title: 'Standing split on both sides', type: 'custom', startValue: 0, currentValue: 1, targetValue: 1, unit: 'done', days: -12, status: 'completed', notes: 'Held both sides for 10 seconds.' },
  ],
  jordan: [
    { title: 'Deadlift 240 kg', type: 'strength', startValue: 205, currentValue: 232.5, targetValue: 240, unit: 'kg', days: 50 },
    { title: 'Back squat 200 kg', type: 'strength', startValue: 165, currentValue: 185, targetValue: 200, unit: 'kg', days: 80 },
    { title: 'Compete at 93 kg', type: 'weight', startValue: 89.4, currentValue: 92, targetValue: 93, unit: 'kg', days: 40 },
  ],
  sofia: [
    { title: 'Finish a 50K trail ultra', type: 'endurance', startValue: 0, currentValue: 32, targetValue: 50, unit: 'km', days: 120, notes: 'Longest training run so far: 32 km.' },
    { title: 'Run 1,000 km this year', type: 'endurance', startValue: 0, currentValue: 780, targetValue: 1000, unit: 'km', days: 45 },
    { title: '10 strict pull-ups', type: 'strength', startValue: 4, currentValue: 7, targetValue: 10, unit: 'reps', days: 60 },
  ],
  marcus: [
    { title: 'Run 10K under 40 minutes', type: 'endurance', startValue: 43.5, currentValue: 40.2, targetValue: 40, unit: 'min', days: 35 },
    { title: '100 unbroken double-unders', type: 'habit', startValue: 20, currentValue: 64, targetValue: 100, unit: 'reps', days: 40 },
    { title: 'Clean & jerk 120 kg', type: 'strength', startValue: 95, currentValue: 110, targetValue: 120, unit: 'kg', days: 70 },
  ],
  priya: [
    { title: 'Run 5K under 21 minutes', type: 'endurance', startValue: 22.2, currentValue: 20.6, targetValue: 21, unit: 'min', days: 20, status: 'completed', notes: '20:36 at the club time trial.' },
    { title: 'Coach 25 runners to a personal best', type: 'custom', startValue: 0, currentValue: 17, targetValue: 25, unit: 'runners', days: 90 },
    { title: 'Mobility 5x per week', type: 'habit', startValue: 0, currentValue: 4, targetValue: 5, unit: 'sessions', days: 30 },
  ],
  elena: [
    { title: 'Full front splits', type: 'custom', startValue: 18, currentValue: 6, targetValue: 0, unit: 'cm', days: 60 },
    { title: 'Teach 100 Pilates classes', type: 'habit', startValue: 0, currentValue: 63, targetValue: 100, unit: 'classes', days: 120 },
    { title: 'Average 8,000 steps daily', type: 'habit', startValue: 0, currentValue: 30, targetValue: 30, unit: 'days', days: -1, status: 'completed' },
  ],
  daniel: [
    { title: '20 strict pull-ups', type: 'strength', startValue: 8, currentValue: 13, targetValue: 20, unit: 'reps', days: 70 },
    { title: 'Complete 12 boxing rounds fresh', type: 'habit', startValue: 6, currentValue: 10, targetValue: 12, unit: 'rounds', days: 40 },
    { title: 'First muscle-up', type: 'strength', startValue: 0, currentValue: 0, targetValue: 1, unit: 'reps', days: 90, notes: 'Working on negatives and false grip.' },
  ],
};

const REMINDERS = {
  demo: [
    { title: 'Morning mobility flow', type: 'workout', time: '06:45', daysOfWeek: [1, 2, 3, 4, 5], notes: '10 minutes before coffee.' },
    { title: 'Log lunch + water', type: 'meal', time: '13:00', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] },
    { title: 'Pre-workout meal', type: 'meal', time: '17:30', daysOfWeek: [1, 3, 5], notes: 'Carbs + protein 90 minutes before training.' },
    { title: 'Weekly weigh-in', type: 'goal', time: '08:00', daysOfWeek: [0], enabled: false },
    { title: 'Evening walk', type: 'workout', time: '20:00', daysOfWeek: [2, 4, 6], notes: '20–30 minutes, easy pace.' },
  ],
  maya: [
    { title: 'Sunrise yoga', type: 'workout', time: '06:15', daysOfWeek: [1, 2, 3, 4, 5] },
    { title: 'Hydrate before long run', type: 'water', time: '07:00', daysOfWeek: [0, 6] },
    { title: 'Mobility reset', type: 'workout', time: '18:30', daysOfWeek: [2, 4] },
  ],
  jordan: [
    { title: 'Pre-lift caffeine', type: 'meal', time: '16:00', daysOfWeek: [1, 2, 3, 4, 5] },
    { title: 'Log top set', type: 'goal', time: '19:30', daysOfWeek: [1, 3, 5] },
    { title: 'Sleep wind-down', type: 'custom', time: '22:00', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], notes: 'Screens off, lights low.' },
  ],
  sofia: [
    { title: 'Trail Tuesday', type: 'workout', time: '17:45', daysOfWeek: [2] },
    { title: 'Pack run snacks', type: 'meal', time: '07:30', daysOfWeek: [0, 6] },
  ],
  marcus: [
    { title: 'Row intervals', type: 'workout', time: '07:00', daysOfWeek: [1, 4] },
    { title: 'Protein with every meal', type: 'meal', time: '12:30', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] },
  ],
  priya: [
    { title: 'Easy run with the club', type: 'workout', time: '18:00', daysOfWeek: [2, 4] },
    { title: 'Review athlete check-ins', type: 'custom', time: '20:30', daysOfWeek: [0] },
  ],
  elena: [
    { title: 'Morning Pilates', type: 'workout', time: '07:30', daysOfWeek: [1, 3, 5] },
    { title: 'Step goal walk', type: 'workout', time: '18:00', daysOfWeek: [0, 2, 4, 6] },
  ],
  daniel: [
    { title: 'Pull-up practice', type: 'workout', time: '17:00', daysOfWeek: [1, 2, 4, 5] },
    { title: 'Mobility before bed', type: 'workout', time: '21:30', daysOfWeek: [0, 3, 6] },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Social graph
// ─────────────────────────────────────────────────────────────────────────────
const FOLLOW = {
  demo: ['maya', 'jordan', 'sofia', 'marcus', 'priya'],
  maya: ['demo', 'sofia', 'priya', 'elena'],
  jordan: ['demo', 'marcus', 'daniel'],
  sofia: ['demo', 'maya', 'priya', 'elena'],
  marcus: ['demo', 'jordan', 'daniel', 'priya'],
  priya: ['demo', 'maya', 'sofia', 'marcus', 'elena'],
  elena: ['maya', 'sofia', 'priya', 'daniel'],
  daniel: ['demo', 'jordan', 'marcus', 'elena'],
  admin: [],
};

// ─────────────────────────────────────────────────────────────────────────────
// Community posts
// ─────────────────────────────────────────────────────────────────────────────
const POSTS = [
  {
    key: 'consistency',
    author: 'maya',
    daysAgo: 1,
    title: 'How do you stay consistent on low-energy days?',
    body: 'Some days the tank is just empty. I used to skip entirely; now I commit to a 10-minute mobility flow and often end up doing more. What is your “minimum viable workout” rule?',
    tags: ['mindset', 'recovery'],
    likes: ['demo', 'jordan', 'sofia', 'priya', 'elena'],
    replies: [
      { author: 'demo', body: 'Rule of 10: just start with 10 minutes. If I still feel awful after that, I stop with zero guilt. Works 9/10 times.' },
      { author: 'jordan', body: 'Same. I keep a “bad day” session in my program: 3 sets of goblet squats plus a walk. Never zero.' },
      { author: 'priya', body: 'For runners: put on the shoes and run one easy kilometre. Most days that becomes five.' },
    ],
  },
  {
    key: 'ppl',
    author: 'jordan',
    daysAgo: 2,
    title: '5 weeks on push/pull/legs — bench up 12 kg',
    body: 'Switched from a bro split to PPL with two compound lifts per session. Sleep and protein at 2 g/kg did the heavy lifting. Happy to share the spreadsheet.',
    tags: ['strength', 'programming'],
    likes: ['demo', 'maya', 'marcus', 'daniel'],
    replies: [
      { author: 'demo', body: 'Please share it — especially how you autoregulate the top set.' },
      { author: 'marcus', body: 'Would also love the conditioning template you pair with it.' },
    ],
  },
  {
    key: 'breakfast',
    author: 'demo',
    daysAgo: 3,
    title: 'My go-to 42 g protein breakfast',
    body: '200 g Greek yogurt + 80 g oats + a scoop of whey + berries. 520 kcal, 42 g protein, and it takes 3 minutes. What is your fastest high-protein breakfast?',
    tags: ['nutrition', 'breakfast'],
    likes: ['maya', 'sofia', 'priya', 'elena'],
    replies: [
      { author: 'sofia', body: 'Saving this. I usually do overnight oats with skyr — same energy.' },
      { author: 'elena', body: 'Add chia seeds and it keeps me full until lunch.' },
    ],
  },
  {
    key: 'trail',
    author: 'sofia',
    daysAgo: 4,
    title: 'Trail running changed my relationship with cardio',
    body: 'Treadmill felt like punishment. Trails feel like play. Six weeks in and my easy pace dropped by 30 seconds per km without adding intensity. Go find a hill.',
    tags: ['running', 'outdoors'],
    likes: ['demo', 'maya', 'jordan', 'priya'],
    replies: [
      { author: 'maya', body: 'This is the way. Hills are free speed.' },
      { author: 'priya', body: 'Trail time also builds ankle strength you cannot get on the road.' },
    ],
  },
  {
    key: 'easy-pace',
    author: 'priya',
    daysAgo: 5,
    title: 'The easy-run trap: why 80% of your running should feel boring',
    body: 'Most runners run their easy days too hard and their hard days too easy. If you cannot hold a conversation, it is not easy. Slow down, stack volume, and watch your race pace improve.',
    tags: ['running', 'coaching', 'endurance'],
    likes: ['demo', 'maya', 'sofia', 'marcus', 'jordan'],
    replies: [
      { author: 'sofia', body: 'Needed this reminder. My “easy” runs were tempo runs in disguise.' },
      { author: 'demo', body: 'Dropped 15 seconds off my 5K by slowing down. Counterintuitive but true.' },
    ],
  },
  {
    key: 'hybrid',
    author: 'marcus',
    daysAgo: 6,
    title: 'Hybrid training: how I balance lifting and 10K prep',
    body: 'Three lifts, three runs, one full rest day. The trick is putting the hardest run and the heaviest lower-body day as far apart as possible. Recovery is the program.',
    tags: ['hybrid', 'programming', 'strength'],
    likes: ['demo', 'jordan', 'priya', 'daniel'],
    replies: [
      { author: 'jordan', body: 'Separating heavy squats and intervals saved my knees.' },
      { author: 'priya', body: 'Love this. Most hybrid athletes under-eat and under-sleep.' },
    ],
  },
  {
    key: 'hips',
    author: 'elena',
    daysAgo: 7,
    title: 'Three mobility drills for desk-bound hips',
    body: '90/90 hip switches, couch stretch and a controlled lunge with rotation. Two rounds each side, most days. No equipment, no excuses, noticeably better squats.',
    tags: ['mobility', 'recovery'],
    likes: ['maya', 'sofia', 'demo', 'daniel'],
    replies: [{ author: 'maya', body: 'The 90/90 switch is my favourite warm-up. Great picks.' }],
  },
  {
    key: 'calisthenics',
    author: 'daniel',
    daysAgo: 8,
    title: 'Month 3 of calisthenics: what actually moved the needle',
    body: 'Not the fancy skills — the boring stuff. Greasing the groove on pull-ups, slowing down the eccentric, and sleeping eight hours. From 8 to 13 strict reps without adding bodyweight.',
    tags: ['calisthenics', 'progress'],
    likes: ['demo', 'jordan', 'marcus', 'elena'],
    replies: [
      { author: 'jordan', body: 'Eccentric control is underrated for every discipline.' },
      { author: 'demo', body: 'Adding slow negatives to my pull-ups this block.' },
    ],
  },
  {
    key: 'progress',
    author: 'demo',
    daysAgo: 9,
    title: 'Week 12 update: 4.4 kg down, bench up 16 kg',
    body: 'A small deficit, protein high, three lifts and two conditioning sessions a week. No crash diet, no magic supplement. Just logging everything and showing up. Ask me anything about the block.',
    tags: ['progress', 'consistency', 'strength'],
    likes: ['maya', 'jordan', 'sofia', 'marcus', 'priya', 'elena'],
    replies: [
      { author: 'marcus', body: 'Great results. How did you manage hunger on training days?' },
      { author: 'demo', body: 'More volume from vegetables and a protein snack before bed. Nothing fancy.' },
      { author: 'priya', body: 'This is what sustainable looks like. Well done.' },
    ],
  },
  {
    key: 'welcome',
    author: 'admin',
    daysAgo: 14,
    title: 'Welcome to the PulseFit community',
    body: 'A quick house rule: be generous, be specific, and celebrate the boring wins. Share your training, ask questions, and support someone else’s progress this week. We are glad you are here.',
    tags: ['announcement', 'community'],
    likes: ['demo', 'maya', 'jordan', 'sofia', 'marcus', 'priya', 'elena', 'daniel'],
    replies: [{ author: 'maya', body: 'Happy to be here. This place already feels different.' }],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Feedback tickets
// ─────────────────────────────────────────────────────────────────────────────
const TICKETS = [
  {
    user: 'demo',
    daysAgo: 3,
    category: 'feature',
    subject: 'Apple Health / Google Fit sync',
    message: 'Would love an automatic sync so my runs and steps appear in PulseFit without double logging. Any plans for this?',
    status: 'in_progress',
    replies: [
      { daysAgo: 2, message: 'Thanks Rylen — this is on the roadmap. For now, CSV export/import is the workaround. We will update you when the integration ships.' },
    ],
  },
  {
    user: 'maya',
    daysAgo: 1,
    category: 'bug',
    subject: 'Reminder fires twice after editing the time',
    message: 'I changed my morning yoga reminder from 06:00 to 06:15 and received two notifications this morning. It looks like the old schedule is still active.',
    status: 'open',
    replies: [],
  },
  {
    user: 'jordan',
    daysAgo: 5,
    category: 'feature',
    subject: 'Plate calculator for warm-up sets',
    message: 'A quick plate calculator under each barbell exercise would save me a lot of mental maths mid-session, especially for warm-up ramps.',
    status: 'in_progress',
    replies: [
      { daysAgo: 4, message: 'Good call. We are designing a per-side plate view that also handles kilo and pound plates.' },
    ],
  },
  {
    user: 'sofia',
    daysAgo: 8,
    category: 'general',
    subject: 'Export trail runs with elevation data',
    message: 'The CSV export includes distance and duration but not elevation gain. Could that be added for trail runs?',
    status: 'resolved',
    replies: [
      { daysAgo: 7, message: 'Elevation is now included in the workout CSV export. Thanks for the detailed report.' },
    ],
  },
  {
    user: 'marcus',
    daysAgo: 2,
    category: 'support',
    subject: 'Cannot upload a profile photo from iPhone',
    message: 'Uploading a HEIC photo from my iPhone fails silently. JPEG works. Is HEIC supported, or should I convert first?',
    status: 'open',
    replies: [],
  },
  {
    user: 'elena',
    daysAgo: 12,
    category: 'account',
    subject: 'Change the email on my account',
    message: 'I would like to move my account to my new work email. I could not find the option in Settings.',
    status: 'resolved',
    replies: [
      { daysAgo: 11, message: 'We have updated the email on your account and sent a confirmation. You can sign in with either address for the next 24 hours.' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Generators
// ─────────────────────────────────────────────────────────────────────────────
function generateWorkouts(user, persona) {
  const docs = [];
  for (let i = persona.days - 1; i >= 0; i -= 1) {
    if (i !== 0 && rand() < persona.restChance) continue;
    const date = addDays(today, -i);
    date.setUTCHours(6 + (i % 4), 10 + (i % 3) * 10, 0, 0);

    const step = persona.days - 1 - i;
    const key = persona.plan[step % persona.plan.length];
    const template = TEMPLATES[key];
    const progression = step / Math.max(1, persona.days - 1);

    const exercises = template.exercises.map((exercise) => ({
      ...exercise,
      weight: exercise.weight ? round1(exercise.weight * persona.strength * (1 + progression * 0.1)) : 0,
    }));

    const durationMin =
      template.category === 'strength'
        ? randInt(42, 72)
        : template.category === 'cardio'
          ? randInt(28, 92)
          : template.category === 'mobility'
            ? randInt(30, 60)
            : randInt(35, 80);

    docs.push({
      user: user._id,
      title: template.title,
      category: template.category,
      tags: template.tags,
      notes: i === 0 ? persona.latestNote : '',
      durationMin,
      caloriesBurned:
        template.category === 'strength'
          ? randInt(300, 520)
          : template.category === 'mobility'
            ? randInt(150, 280)
            : randInt(360, 720),
      performedAt: date,
      favorite: step % 11 === 0,
      exercises,
    });
  }
  return docs;
}

function generateNutrition(user, days) {
  const entries = [];
  const water = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    const dayFactor = i === 0 ? 0.65 : 1;
    ['breakfast', 'lunch', 'dinner', 'snack'].forEach((mealType, mealIndex) => {
      if (mealType === 'snack' && rand() < 0.3) return;
      const foods = FOODS[mealType];
      const count = mealType === 'snack' ? 1 : randInt(1, Math.min(3, foods.length));
      for (let n = 0; n < count; n += 1) {
        const food = foods[(n + mealIndex + i) % foods.length];
        entries.push({
          user: user._id,
          date,
          mealType,
          foodName: food.foodName,
          quantity: 1,
          servingSize: food.servingSize,
          calories: Math.round(food.calories * dayFactor),
          protein: Math.round(food.protein * dayFactor),
          carbs: Math.round(food.carbs * dayFactor),
          fat: Math.round(food.fat * dayFactor),
        });
      }
    });
    water.push({ user: user._id, date, ml: i === 0 ? 900 : randInt(1800, 3300) });
  }
  return { entries, water };
}

function generateProgress(user, config) {
  const docs = [];
  const span = Math.max(1, config.weeks - 1);
  for (let week = config.weeks - 1; week >= 0; week -= 1) {
    const date = addDays(today, -week * 7);
    const step = config.weeks - 1 - week;
    const ratio = step / span;
    const isLatest = week === 0;
    const weight = isLatest
      ? config.endWeight
      : config.startWeight + (config.endWeight - config.startWeight) * ratio + (rand() - 0.5) * 0.3;
    const bodyFat = isLatest
      ? config.endBodyFat
      : config.startBodyFat + (config.endBodyFat - config.startBodyFat) * ratio + (rand() - 0.5) * 0.25;

    docs.push({
      user: user._id,
      date,
      weightKg: round1(weight),
      bodyFatPct: round1(bodyFat),
      restingHeartRate: randInt(config.hr[0], config.hr[1]),
      measurements: {
        chest: round1(config.measurements.chest + ratio * 1.2),
        waist: round1(config.measurements.waist - ratio * 2.4),
        hips: config.measurements.hips,
        arms: round1(config.measurements.arms + ratio * 1.1),
        thighs: config.measurements.thighs,
      },
      performance: config.performance.map((item) => ({
        label: item.label,
        value: round1(item.from + (item.to - item.from) * ratio + (rand() - 0.5) * Math.abs(item.to - item.from) * 0.04),
        unit: item.unit,
      })),
      mood: pick(['great', 'good', 'good', 'okay']),
      notes: isLatest ? config.note : '',
    });
  }
  return docs;
}

// ─────────────────────────────────────────────────────────────────────────────
// Seed
// ─────────────────────────────────────────────────────────────────────────────
async function seedDatabase() {
  logger.info('Clearing all application data…');
  await Promise.all([
    Workout.deleteMany({}),
    NutritionEntry.deleteMany({}),
    WaterLog.deleteMany({}),
    Progress.deleteMany({}),
    Goal.deleteMany({}),
    Notification.deleteMany({}),
    Reminder.deleteMany({}),
    Feedback.deleteMany({}),
    Post.deleteMany({}),
    Otp.deleteMany({}),
    User.deleteMany({}),
  ]);

  logger.info('Creating member accounts…');
  const users = {};

  for (const person of PEOPLE) {
    const user = await User.create({
      name: person.name,
      username: person.username,
      email: person.email,
      password: MEMBER_PASSWORD,
      isVerified: true,
      avatar: person.avatar,
      bio: person.bio,
      dateOfBirth: new Date(person.dateOfBirth),
      gender: person.gender,
      heightCm: person.heightCm,
      weightKg: person.weightKg,
      fitnessGoal: person.fitnessGoal,
      activityLevel: person.activityLevel,
      theme: person.theme || 'dark',
      privacy: person.privacy,
      consent: { accepted: true, acceptedAt: addDays(now, -person.joinedDaysAgo) },
      lastLoginAt: addDays(now, -person.lastLoginDaysAgo),
    });
    users[person.key] = user;
    await User.collection.updateOne(
      { _id: user._id },
      { $set: { createdAt: addDays(now, -person.joinedDaysAgo) } }
    );
  }

  const admin = await User.create({
    name: ADMIN.name,
    username: ADMIN.username,
    email: ADMIN.email,
    password: ADMIN.password,
    role: ADMIN.role,
    isVerified: true,
    avatar: ADMIN.avatar,
    bio: ADMIN.bio,
    theme: 'dark',
    consent: { accepted: true, acceptedAt: addDays(now, -ADMIN.joinedDaysAgo) },
    lastLoginAt: now,
  });
  users.admin = admin;
  await User.collection.updateOne({ _id: admin._id }, { $set: { createdAt: addDays(now, -ADMIN.joinedDaysAgo) } });

  logger.info('Linking the social graph…');
  const following = {};
  const followers = {};
  Object.keys(users).forEach((key) => {
    following[key] = [];
    followers[key] = [];
  });
  Object.entries(FOLLOW).forEach(([fromKey, toKeys]) => {
    toKeys.forEach((toKey) => {
      following[fromKey].push(users[toKey]._id);
      followers[toKey].push(users[fromKey]._id);
    });
  });
  await Promise.all(
    Object.keys(users).map((key) =>
      User.updateOne({ _id: users[key]._id }, { $set: { following: following[key], followers: followers[key] } })
    )
  );

  logger.info('Generating workouts, nutrition and progress…');
  const workoutDocs = [];
  const nutritionDocs = [];
  const waterDocs = [];
  const progressDocs = [];

  Object.entries(PERSONAS).forEach(([key, persona]) => {
    const user = users[key];
    workoutDocs.push(...generateWorkouts(user, persona));
    const nutrition = generateNutrition(user, NUTRITION_DAYS[key] || 7);
    nutritionDocs.push(...nutrition.entries);
    waterDocs.push(...nutrition.water);
    progressDocs.push(...generateProgress(user, PROGRESS_CONFIG[key]));
  });

  await Promise.all([
    Workout.insertMany(workoutDocs),
    NutritionEntry.insertMany(nutritionDocs),
    WaterLog.insertMany(waterDocs),
    Progress.insertMany(progressDocs),
  ]);

  logger.info('Creating goals and reminders…');
  const goalDocs = [];
  Object.entries(GOALS).forEach(([key, goals]) => {
    goals.forEach((goal) => {
      goalDocs.push({
        user: users[key]._id,
        title: goal.title,
        type: goal.type,
        startValue: goal.startValue,
        currentValue: goal.currentValue,
        targetValue: goal.targetValue,
        unit: goal.unit,
        deadline: addDays(today, goal.days),
        status: goal.status || 'active',
        notes: goal.notes || '',
      });
    });
  });
  await Goal.insertMany(goalDocs);

  const reminderDocs = [];
  Object.entries(REMINDERS).forEach(([key, reminders]) => {
    reminders.forEach((reminder) => {
      reminderDocs.push({ user: users[key]._id, ...reminder });
    });
  });
  await Reminder.insertMany(reminderDocs);

  logger.info('Creating community conversations…');
  const postIds = {};
  for (const post of POSTS) {
    const createdAt = addDays(now, -post.daysAgo);
    const replies = post.replies.map((reply, index) => ({
      author: users[reply.author]._id,
      body: reply.body,
      createdAt: new Date(createdAt.getTime() + (index + 1) * 3 * 60 * 60 * 1000),
    }));
    const created = await Post.create({
      author: users[post.author]._id,
      title: post.title,
      body: post.body,
      tags: post.tags,
      likes: post.likes.map((key) => users[key]._id),
      replies,
      createdAt,
      updatedAt: createdAt,
    });
    postIds[post.key] = created._id;
  }

  logger.info('Creating notifications…');
  const notificationDocs = [
    { user: 'demo', type: 'follower', title: 'New follower', message: 'Maya Lin started following you.', link: `/u/${users.maya._id}`, read: false, hoursAgo: 1 },
    { user: 'demo', type: 'reply', title: 'New reply', message: 'Jordan Blake replied to “My go-to 42 g protein breakfast”.', link: `/community/${postIds.breakfast}`, read: false, hoursAgo: 3 },
    { user: 'demo', type: 'like', title: 'New like', message: 'Priya Nair liked your post “Week 12 update: 4.4 kg down, bench up 16 kg”.', link: `/community/${postIds.progress}`, read: false, hoursAgo: 5 },
    { user: 'demo', type: 'goal', title: 'Bench goal 88% complete', message: 'You are 8.4 kg from your 100 kg target. Keep stacking sessions.', link: '/goals', read: false, hoursAgo: 9 },
    { user: 'demo', type: 'system', title: 'Your 12-week check-in is ready', message: 'You are down 4.4 kg with your bench up 16 kg. See the full breakdown.', link: '/analytics', read: false, hoursAgo: 20 },
    { user: 'demo', type: 'workout', title: 'Leg day is waiting', message: 'Your last leg session was 4 days ago. Time to squat.', link: '/workouts', read: true, hoursAgo: 30 },
    { user: 'demo', type: 'reminder', title: 'Morning mobility in 15 minutes', message: 'Full-body flow · 06:45 · 10 minutes.', link: '/reminders', read: true, hoursAgo: 36 },
    { user: 'demo', type: 'follower', title: 'New follower', message: 'Marcus Johnson started following you.', link: `/u/${users.marcus._id}`, read: true, hoursAgo: 50 },
    { user: 'maya', type: 'reply', title: 'New reply', message: 'Sofia Reyes replied to your post about low-energy days.', link: `/community/${postIds.consistency}`, read: false, hoursAgo: 2 },
    { user: 'maya', type: 'follower', title: 'New follower', message: 'Priya Nair started following you.', link: `/u/${users.priya._id}`, read: false, hoursAgo: 14 },
    { user: 'jordan', type: 'like', title: 'New like', message: 'Marcus Johnson liked your PPL progress post.', link: `/community/${postIds.ppl}`, read: false, hoursAgo: 4 },
    { user: 'sofia', type: 'reply', title: 'New reply', message: 'Priya Nair replied to your trail running post.', link: `/community/${postIds.trail}`, read: false, hoursAgo: 6 },
    { user: 'marcus', type: 'follower', title: 'New follower', message: 'Daniel Kim started following you.', link: `/u/${users.daniel._id}`, read: true, hoursAgo: 22 },
    { user: 'priya', type: 'reply', title: 'New reply', message: 'Rylen replied to “The easy-run trap”.', link: `/community/${postIds['easy-pace']}`, read: false, hoursAgo: 8 },
    { user: 'elena', type: 'like', title: 'New like', message: 'Maya Lin liked your mobility drills post.', link: `/community/${postIds.hips}`, read: true, hoursAgo: 28 },
    { user: 'daniel', type: 'like', title: 'New like', message: 'Jordan Blake liked your calisthenics update.', link: `/community/${postIds.calisthenics}`, read: false, hoursAgo: 12 },
    { user: 'admin', type: 'system', title: 'Support queue summary', message: '2 open · 2 in progress · 2 resolved this week.', link: '/admin/feedback', read: false, hoursAgo: 6 },
  ].map((notification) => {
    const createdAt = new Date(now.getTime() - notification.hoursAgo * 60 * 60 * 1000);
    return {
      user: users[notification.user]._id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      link: notification.link,
      read: notification.read,
      createdAt,
      updatedAt: createdAt,
    };
  });
  await Notification.insertMany(notificationDocs);

  logger.info('Creating support tickets…');
  for (const ticket of TICKETS) {
    const person = PEOPLE.find((entry) => entry.key === ticket.user);
    const createdAt = addDays(now, -ticket.daysAgo);
    await Feedback.create({
      user: users[ticket.user]._id,
      name: person.name,
      email: person.email,
      category: ticket.category,
      subject: ticket.subject,
      message: ticket.message,
      status: ticket.status,
      replies: ticket.replies.map((reply, index) => ({
        author: admin._id,
        name: admin.name,
        message: reply.message,
        createdAt: new Date(createdAt.getTime() + (index + 1) * 24 * 60 * 60 * 1000),
      })),
      createdAt,
      updatedAt: createdAt,
    });
  }

  logger.info('──────────────────────────────────────────────');
  logger.info('✅ Professional demo data ready');
  logger.info(`   Primary demo:  demo@pulsefit.app / ${MEMBER_PASSWORD}  (display name: Rylen)`);
  logger.info(`   Admin:         admin@pulsefit.app / Admin@1234 (Team Rylen shared account)`);
  logger.info('   Member logins: maya@, jordan@, sofia@, marcus@, priya@, elena@, daniel@pulsefit.app');
  logger.info('   Password for every member account: Demo@1234');
  logger.info(`   Members: ${Object.keys(users).length} · Workouts: ${workoutDocs.length} · Meals: ${nutritionDocs.length}`);
  logger.info(`   Progress: ${progressDocs.length} · Goals: ${goalDocs.length} · Reminders: ${reminderDocs.length}`);
  logger.info(`   Posts: ${POSTS.length} · Notifications: ${notificationDocs.length} · Tickets: ${TICKETS.length}`);
  logger.info('──────────────────────────────────────────────');
}

(async () => {
  try {
    await connectDB();
    await seedDatabase();
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`);
    logger.error(err.stack);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
})();
