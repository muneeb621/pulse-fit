'use strict';

const app = require('./app');
const config = require('./config/env');
const logger = require('./config/logger');
const { connectDB, disconnectDB } = require('./config/db');

let server;

async function start() {
  await connectDB();

  if (config.isProd && !config.mail.deliverable) {
    logger.warn(
      'No email transport is configured - verification and password-reset OTP emails cannot be delivered. Set BREVO_API_KEY (HTTPS email API) or SMTP_HOST, SMTP_USER and SMTP_PASS.'
    );
  }

  // ── Reminder scheduler ────────────────────────────────────────
  const { start: startReminders } = require('./services/reminderScheduler');
  startReminders();

  // ── REST of the server ────────────────────────────────────────
  server = app.listen(config.port, () => {
    logger.info(`PulseFit API ready on http://localhost:${config.port} (${config.env})`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(
        `Port ${config.port} is already in use. Another PulseFit API is running — stop it, or set PORT in server/.env.`
      );
    } else {
      logger.error('Server error', { message: err.message });
    }
    process.exit(1);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully…`);
    server.close(async () => {
      try {
        await disconnectDB();
      } catch (_err) {
        /* ignore */
      }
      logger.info('Shutdown complete.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  ['SIGINT', 'SIGTERM'].forEach((signal) => process.on(signal, () => shutdown(signal)));
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason: reason instanceof Error ? reason.message : reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { message: err.message, stack: err.stack });
  process.exit(1);
});

start().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
