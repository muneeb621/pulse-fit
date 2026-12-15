'use strict';

const request = require('supertest');
const app = require('../src/app');

const DEFAULT_PASSWORD = 'TestPass123';

function uniqueEmail(prefix = 'user') {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@pulsefit.test`;
}

function uniqueUsername(prefix = 'tester') {
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${stamp}${random}`.slice(0, 24);
}

async function registerUser(overrides = {}) {
  const email = overrides.email || uniqueEmail();
  const username = overrides.username || uniqueUsername();
  const payload = {
    name: 'Test Runner',
    username,
    email,
    password: DEFAULT_PASSWORD,
    acceptTerms: true,
    ...overrides,
  };

  const response = await request(app).post('/api/auth/register').send(payload);
  return {
    response,
    payload,
    token: response.body?.data?.token,
    user: response.body?.data?.user,
  };
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

async function createWorkout(token, overrides = {}) {
  const payload = {
    title: 'Morning strength',
    category: 'strength',
    durationMin: 45,
    caloriesBurned: 320,
    tags: ['push', 'Upper'],
    exercises: [
      { name: 'Bench press', muscleGroup: 'chest', sets: 4, reps: 8, weight: 60 },
      { name: 'Overhead press', muscleGroup: 'shoulders', sets: 3, reps: 10, weight: 30 },
    ],
    ...overrides,
  };
  return request(app).post('/api/workouts').set(auth(token)).send(payload);
}

async function createNutritionEntry(token, overrides = {}) {
  const payload = {
    mealType: 'breakfast',
    foodName: 'Oats with banana',
    quantity: 1,
    calories: 350,
    protein: 12,
    carbs: 58,
    fat: 7,
    ...overrides,
  };
  return request(app).post('/api/nutrition').set(auth(token)).send(payload);
}

module.exports = {
  app,
  request,
  auth,
  registerUser,
  createWorkout,
  createNutritionEntry,
  uniqueEmail,
  uniqueUsername,
  DEFAULT_PASSWORD,
};
