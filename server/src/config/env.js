'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const requestedSameSite = (process.env.COOKIE_SAMESITE || 'lax').toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(requestedSameSite) ? requestedSameSite : 'lax';

const csv = (value) =>
  String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const config = {
  env: process.env.NODE_ENV || 'development',
  isProd,
  isTest,
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  mongoLocalUri: process.env.MONGODB_LOCAL_URI || 'mongodb://127.0.0.1:27017/pulsefit',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: 'token',
  cookieMaxAgeMs: 7 * 24 * 60 * 60 * 1000,
  // SameSite=None (+ Secure) is needed only when the SPA calls the API cross-site
  // without a same-origin rewrite/proxy (e.g. Vercel → Railway directly).
  cookieSameSite,
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd || cookieSameSite === 'none',
  uploadDir: path.join(__dirname, '..', '..', 'uploads'),
  maxUploadBytes: 2 * 1024 * 1024,
};

// ── AI Coach provider chain (Groq → OpenRouter → built-in rules) ──────────
const openrouterModels = csv(
  process.env.OPENROUTER_MODEL || 'google/gemma-4-26b-a4b-it:free,meta/muse-ember-1.1:free'
).slice(0, 4);

config.ai = {
  groq: {
    apiKey: (process.env.GROK_API_KEY || '').trim(),
    baseUrl: (process.env.GROK_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
    model: (process.env.GROK_MODEL || 'openai/gpt-oss-120b').trim(),
    timeoutMs: Number(process.env.GROK_TIMEOUT_MS) || 18000,
    reasoningEffort: (process.env.GROK_REASONING_EFFORT || 'low').trim(),
  },
  openrouter: {
    apiKey: (process.env.OPENROUTER_API_KEY || '').trim(),
    baseUrl: (process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/+$/, ''),
    models: openrouterModels.length ? openrouterModels : ['google/gemma-4-26b-a4b-it:free'],
    timeoutMs: Number(process.env.OPENROUTER_TIMEOUT_MS) || 9000,
    siteUrl: process.env.OPENROUTER_SITE_URL || 'https://pulsefit.vercel.app',
    siteName: process.env.OPENROUTER_SITE_NAME || 'PulseFit',
  },
  maxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS) || 340,
  maxHistory: 8,
};

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production.');
}

module.exports = config;
