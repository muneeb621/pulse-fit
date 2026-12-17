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

/**
 * Register a member and complete the email-OTP step so tests get a usable
 * session. `registerUser` returns the verified session in `response` (with
 * token/user) plus `registerResponse` for the initial 201 challenge.
 * Set `overrides.autoVerify = false` to stop after registration.
 */
async function registerUser(overrides = {}) {
  const { autoVerify = true, ...rest } = overrides;
  const email = rest.email || uniqueEmail();
  const username = rest.username || uniqueUsername();
  const payload = {
    name: 'Rylen Tester',
    username,
    email,
    password: DEFAULT_PASSWORD,
    acceptTerms: true,
    ...rest,
  };

  const registerResponse = await request(app).post('/api/auth/register').send(payload);
  let response = registerResponse;

  if (autoVerify && registerResponse.status === 201 && registerResponse.body?.data?.requiresVerification) {
    const code = registerResponse.body.data.devCode;
    if (code) {
      response = await request(app).post('/api/auth/verify-email').send({ email: payload.email, code });
    }
  }

  return {
    response,
    registerResponse,
    payload,
    token: response.body?.data?.token,
    user: response.body?.data?.user || registerResponse.body?.data?.user,
    devCode: registerResponse.body?.data?.devCode,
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
