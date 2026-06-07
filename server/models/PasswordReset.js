const mongoose = require('mongoose');

const passwordResetSchema = new mongoose.Schema({
  // Hashed reset token — raw token goes in the email link
  tokenHash: { type: String, required: true },
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },
  used:      { type: Boolean, default: false },
}, { timestamps: true });

// Auto-expire documents after expiresAt
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('PasswordReset', passwordResetSchema);
