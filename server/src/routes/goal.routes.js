'use strict';

const express = require('express');
const { list, create, update, setStatus, remove } = require('../controllers/goalController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { writeLimiter } = require('../middleware/rateLimits');
const { mongoId } = require('../validators/common');
const { createRules, updateRules, statusRules } = require('../validators/goalValidators');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.post('/', writeLimiter, createRules, validate, create);
router.put('/:id', writeLimiter, mongoId(), updateRules, validate, update);
router.patch('/:id/status', mongoId(), statusRules, validate, setStatus);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
