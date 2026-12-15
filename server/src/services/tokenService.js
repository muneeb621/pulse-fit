'use strict';

const jwt = require('jsonwebtoken');
const config = require('../config/env');

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    issuer: 'pulsefit',
  });
}

function baseCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure,
    path: '/',
  };
}

function cookieOptions() {
  return {
    ...baseCookieOptions(),
    maxAge: config.cookieMaxAgeMs,
  };
}

function setAuthCookie(res, token) {
  res.cookie(config.cookieName, token, cookieOptions());
}

function clearAuthCookie(res) {
  res.clearCookie(config.cookieName, baseCookieOptions());
}

module.exports = { signToken, setAuthCookie, clearAuthCookie };
