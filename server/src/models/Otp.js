'use strict';

const mongoose = require('mongoose');

const OTP_PURPOSES = ['verify_email', 'reset_password'];

/**
 * One-time codes for email verification and password resets.
 * Only an HMAC of the code is stored; plaintext codes exist solely in memory
 * and in the delivered email. Documents expire automatically via TTL index.
 */
const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, enum: OTP_PURPOSES, required: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

otpSchema.index({ email: 1, purpose: 1, createdAt: -1 });
// MongoDB removes the document shortly after the code expires.
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 60 });

module.exports = mongoose.model('Otp', otpSchema);
module.exports.OTP_PURPOSES = OTP_PURPOSES;
