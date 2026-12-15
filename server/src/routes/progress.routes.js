'use strict';

const express = require('express');
const { list, latest, create, update, remove } = require('../controllers/progressController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { writeLimiter } = require('../middleware/rateLimits');
const { mongoId } = require('../validators/common');
const { createRules, updateRules } = require('../validators/progressValidators');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.get('/latest', latest);
router.post('/', writeLimiter, createRules, validate, create);
router.put('/:id', writeLimiter, mongoId(), updateRules, validate, update);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
