const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const refreshTokenSchema = new mongoose.Schema({
  // Hashed token — raw token only exists in the httpOnly cookie
  tokenHash: { type: String, required: true },
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },
  isRevoked: { type: Boolean, default: false },
  // Track device/IP for security audit
  userAgent: { type: String, default: '' },
  ip:        { type: String, default: '' },
}, { timestamps: true });

// Auto-expire documents from MongoDB after expiresAt
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Static: hash a raw token for storage
refreshTokenSchema.statics.hashToken = async function (rawToken) {
  return bcrypt.hash(rawToken, 10);
};

// Static: find a valid (not revoked, not expired) token by user
refreshTokenSchema.statics.findValid = async function (userId) {
  return this.find({
    user: userId,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  });
};

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
