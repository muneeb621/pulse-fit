'use strict';

const { param } = require('express-validator');

const mongoId = (name = 'id') => param(name).isMongoId().withMessage('Invalid identifier');

const isDateish = (value) => {
  if (!value) return true;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00.000Z` : value);
  return !Number.isNaN(date.getTime());
};

module.exports = { mongoId, isDateish };
