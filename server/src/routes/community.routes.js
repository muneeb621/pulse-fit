'use strict';

const express = require('express');
const { list, getOne, create, toggleLike, addReply, remove, removeReply } = require('../controllers/communityController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { writeLimiter } = require('../middleware/rateLimits');
const { mongoId } = require('../validators/common');
const { createRules, replyRules } = require('../validators/communityValidators');

const router = express.Router();
router.use(protect);

router.get('/posts', list);
router.post('/posts', writeLimiter, createRules, validate, create);
router.get('/posts/:id', mongoId(), validate, getOne);
router.post('/posts/:id/like', mongoId(), validate, toggleLike);
router.post('/posts/:id/replies', writeLimiter, mongoId(), replyRules, validate, addReply);
router.delete('/posts/:id/replies/:replyId', mongoId('id'), mongoId('replyId'), validate, removeReply);
router.delete('/posts/:id', mongoId(), validate, remove);

module.exports = router;
