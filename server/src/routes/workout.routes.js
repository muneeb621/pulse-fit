'use strict';

const express = require('express');
const { list, create, getOne, update, toggleFavorite, remove, meta } = require('../controllers/workoutController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { writeLimiter } = require('../middleware/rateLimits');
const { mongoId } = require('../validators/common');
const { createRules, updateRules } = require('../validators/workoutValidators');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.get('/meta', meta);
router.post('/', writeLimiter, createRules, validate, create);
router.get('/:id', mongoId(), validate, getOne);
router.put('/:id', writeLimiter, mongoId(), updateRules, validate, update);
router.patch('/:id/favorite', mongoId(), validate, toggleFavorite);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
