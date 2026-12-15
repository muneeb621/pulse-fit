'use strict';

const express = require('express');
const { list, markRead, markAllRead, remove } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { mongoId } = require('../validators/common');

const router = express.Router();
router.use(protect);

router.get('/', list);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', mongoId(), validate, markRead);
router.delete('/:id', mongoId(), validate, remove);

module.exports = router;
