'use strict';

const mongoose = require('mongoose');
const config = require('./env');
const logger = require('./logger');

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB.
 * 1. Try Atlas (MONGODB_URI) when configured.
 * 2. Fall back to a local MongoDB instance (MONGODB_LOCAL_URI).
 */
async function connectDB() {
  const candidates = [];
  if (config.mongoUri) {
    candidates.push({ label: 'Atlas', uri: config.mongoUri });
  }
  candidates.push({ label: 'local', uri: config.mongoLocalUri });

  let lastError = null;

  for (const candidate of candidates) {
    try {
      logger.info(`Connecting to MongoDB (${candidate.label})…`);
      await mongoose.connect(candidate.uri, {
        serverSelectionTimeoutMS: 6000,
        maxPoolSize: 20,
        autoIndex: !config.isProd,
      });
      logger.info(`MongoDB connected (${candidate.label}) → ${mongoose.connection.name}`);
      return mongoose.connection;
    } catch (err) {
      lastError = err;
      logger.warn(`MongoDB ${candidate.label} connection failed: ${err.message}`);
      try {
        await mongoose.disconnect();
      } catch (_) {
        /* ignore */
      }
    }
  }

  throw new Error(
    `Unable to connect to MongoDB. Start local MongoDB or set MONGODB_URI. ${lastError ? lastError.message : ''}`
  );
}

async function disconnectDB() {
  await mongoose.connection.close();
}

module.exports = { connectDB, disconnectDB };
