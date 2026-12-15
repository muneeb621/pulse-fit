'use strict';

const fs = require('fs');
const path = require('path');
const winston = require('winston');
const config = require('./env');

const logDir = path.join(__dirname, '..', '..', 'logs');
if (!config.isTest) {
  fs.mkdirSync(logDir, { recursive: true });
}

const formats = [
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ level, message, timestamp, stack, ...meta }) => {
    const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} [${level.toUpperCase()}] ${message}${extra}${stack ? `\n${stack}` : ''}`;
  }),
];

const logger = winston.createLogger({
  level: config.isProd ? 'info' : 'debug',
  format: winston.format.combine(...formats),
  transports: [new winston.transports.Console({ silent: config.isTest })],
});

if (!config.isTest) {
  logger.add(
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 3,
    })
  );
  logger.add(
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 3,
    })
  );
}

module.exports = logger;
