const crypto       = require('crypto');
const bcrypt       = require('bcryptjs');
const User         = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const PasswordReset = require('../models/PasswordReset');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateAccessToken, sendAuthResponse,
  clearRefreshCookie,
} = require('../utils/tokens');
const {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} = require('../utils/emailService');

// ─────────────────────────────────────────────────────────
// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.findOne({ email })) {
    return res.status(400).json({ success: false, message: 'Email already registered.' });
  }

  const user = await User.create({ name, email, password, isVerified: true });

  // Send welcome email (non-blocking — failure won't break registration)
  sendWelcomeEmail({ to: email, name }).catch(console.error);

  await sendAuthResponse(user, 201, req, res);
});

// ─────────────────────────────────────────────────────────
// @desc    Login
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.password) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  await sendAuthResponse(user, 200, req, res);
});

// ─────────────────────────────────────────────────────────
// @desc    Refresh access token using refresh cookie
// @route   POST /api/auth/refresh
// @access  Public (requires valid refresh cookie)
// ─────────────────────────────────────────────────────────
const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.refreshToken;
  if (!rawToken) {
    return res.status(401).json({ success: false, message: 'No refresh token.' });
  }

  // Find all valid (non-revoked, non-expired) tokens for comparison
  // We can't query by hash directly so we find recent ones and compare
  const stored = await RefreshToken.find({
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 }).limit(20);

  let matchedToken = null;
  for (const t of stored) {
    const isMatch = await bcrypt.compare(rawToken, t.tokenHash);
    if (isMatch) { matchedToken = t; break; }
  }

  if (!matchedToken) {
    clearRefreshCookie(res);
    return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
  }

  // Revoke the used token (rotation — each token can only be used once)
  matchedToken.isRevoked = true;
  await matchedToken.save();

  const user = await User.findById(matchedToken.user);
  if (!user) {
    clearRefreshCookie(res);
    return res.status(401).json({ success: false, message: 'User not found.' });
  }

  // Issue brand new access + refresh tokens
  await sendAuthResponse(user, 200, req, res);
});

// ─────────────────────────────────────────────────────────
// @desc    Logout — revoke all refresh tokens
// @route   POST /api/auth/logout
// @access  Private
// ─────────────────────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.refreshToken;

  if (rawToken) {
    // Revoke all tokens for this user (logout from all devices)
    await RefreshToken.updateMany(
      { user: req.user._id, isRevoked: false },
      { isRevoked: true }
    );
  }

  clearRefreshCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

// ─────────────────────────────────────────────────────────
// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
// ─────────────────────────────────────────────────────────
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// ─────────────────────────────────────────────────────────
// @desc    Update profile (name, bio)
// @route   PUT /api/auth/me
// @access  Private
// ─────────────────────────────────────────────────────────
const updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name'];
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true, runValidators: true,
  });
  res.json({ success: true, user });
});

// ─────────────────────────────────────────────────────────
// @desc    Upload avatar
// @route   PUT /api/auth/avatar
// @access  Private
// ─────────────────────────────────────────────────────────
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: req.file.path },
    { new: true }
  );
  res.json({ success: true, avatar: user.avatar, user });
});

// ─────────────────────────────────────────────────────────
// @desc    Change password (while logged in)
// @route   PUT /api/auth/change-password
// @access  Private
// ─────────────────────────────────────────────────────────
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user.password) {
    return res.status(400).json({ success: false, message: 'Use Google login — no password set.' });
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  sendPasswordChangedEmail({ to: user.email, name: user.name }).catch(console.error);

  res.json({ success: true, message: 'Password changed successfully.' });
});

// ─────────────────────────────────────────────────────────
// @desc    Forgot password — send reset email
// @route   POST /api/auth/forgot-password
// @access  Public
// ─────────────────────────────────────────────────────────
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Always respond with 200 — don't leak whether email exists
  if (!user) {
    return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
  }

  // Invalidate any existing tokens for this user
  await PasswordReset.deleteMany({ user: user._id });

  // Generate secure random token
  const rawToken  = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await PasswordReset.create({
    tokenHash,
    user: user._id,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
  });

  await sendPasswordResetEmail({ to: user.email, name: user.name, resetToken: rawToken });

  res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
});

// ─────────────────────────────────────────────────────────
// @desc    Reset password using token from email
// @route   POST /api/auth/reset-password/:token
// @access  Public
// ─────────────────────────────────────────────────────────
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  // Hash the token from URL to compare with stored hash
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const resetRecord = await PasswordReset.findOne({
    tokenHash,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!resetRecord) {
    return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });
  }

  const user = await User.findById(resetRecord.user);
  if (!user) {
    return res.status(400).json({ success: false, message: 'User not found.' });
  }

  // Update password
  user.password = password;
  await user.save();

  // Mark token as used and revoke all refresh tokens
  resetRecord.used = true;
  await resetRecord.save();
  await RefreshToken.updateMany({ user: user._id }, { isRevoked: true });

  sendPasswordChangedEmail({ to: user.email, name: user.name }).catch(console.error);

  res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
});

module.exports = {
  register, login, refresh, logout,
  getMe, updateMe, uploadAvatar,
  changePassword, forgotPassword, resetPassword,
};
