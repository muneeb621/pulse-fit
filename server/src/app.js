'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const config = require('./config/env');
const logger = require('./config/logger');
const routes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimits');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/error');
const AppError = require('./utils/AppError');

const app = express();

app.disable('x-powered-by');
if (config.isProd) app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        connectSrc: ["'self'", 'https:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

const normalizeOrigin = (value) => String(value || '').trim().replace(/\/+$/, '');

const allowedOrigins = new Set(
  [
    normalizeOrigin(config.clientUrl),
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    ...config.corsOrigins.map(normalizeOrigin),
  ].filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin) || config.env === 'development') return callback(null, true);
      return callback(new AppError('Origin not allowed by CORS', 403));
    },
    credentials: true,
  })
);

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

if (!config.isTest) {
  app.use(
    morgan(config.isProd ? 'combined' : 'dev', {
      skip: (req) => req.path === '/api/health',
      stream: { write: (message) => logger.info(message.trim()) },
    })
  );
}

app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', fallthrough: true }));

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'pulsefit-api',
      env: config.env,
      uptimeSec: Math.round(process.uptime()),
      database: states[mongoose.connection.readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api', apiLimiter, routes);

// Serve the built SPA in production.
if (config.isProd) {
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1y', index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
      return res.sendFile(path.join(clientDist, 'index.html'));
    });
  } else {
    logger.warn('client/dist not found — run `npm run build` to serve the SPA from Express.');
  }
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
