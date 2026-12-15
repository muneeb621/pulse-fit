'use strict';

const express = require('express');
const { getDay, getRange, create, update, remove, setWater, presets } = require('../controllers/nutritionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { writeLimiter } = require('../middleware/rateLimits');
const { mongoId } = require('../validators/common');
const { createRules, updateRules, waterRules } = require('../validators/nutritionValidators');

const router = express.Router();
router.use(protect);

router.get('/', getDay);
router.get('/range', getRange);
router.get('/presets', presets);
router.post('/', writeLimiter, createRules, validate, create);
router.put('/water', writeLimiter, waterRules, validate, setWater);
router.put('/:id', writeLimiter, mongoId(), updateRules, validate, update);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
