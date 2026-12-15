'use strict';

const express = require('express');
const { list, create, update, toggle, remove } = require('../controllers/reminderController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { mongoId } = require('../validators/common');
const { createRules, updateRules } = require('../validators/reminderValidators');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.post('/', createRules, validate, create);
router.put('/:id', mongoId(), updateRules, validate, update);
router.patch('/:id/toggle', mongoId(), validate, toggle);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
