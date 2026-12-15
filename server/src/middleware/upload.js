'use strict';

const fs = require('fs');
const path = require('path');
const multer = require('multer');
const config = require('../config/env');
const AppError = require('../utils/AppError');

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg';
    const owner = req.user ? String(req.user._id) : 'anon';
    cb(null, `${owner}-${Date.now()}${ext}`);
  },
});

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const uploadAvatar = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new AppError('Please upload a JPG, PNG, WEBP or GIF image.', 400));
    }
    return cb(null, true);
  },
}).single('avatar');

module.exports = { uploadAvatar };
