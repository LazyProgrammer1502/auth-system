const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String, required: true, trim: true, maxlength: 60,
  },
  email: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
  },
  // Optional — Google OAuth users won't have a password
  password: {
    type: String, minlength: 6, select: false,
  },
  avatar: { type: String, default: '' },
  role:   { type: String, enum: ['user', 'admin'], default: 'user' },

  // Google OAuth
  googleId:   { type: String, default: '' },
  isVerified: { type: Boolean, default: false },

  // Password reset
  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date,   select: false },
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare plain password with hash
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Strip sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
