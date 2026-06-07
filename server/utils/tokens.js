const jwt    = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const RefreshToken = require('../models/RefreshToken');

// ── Access token ─────────────────────────────────────────
// Short-lived JWT stored in memory on the client
const generateAccessToken = (userId, role = 'user') => {
  return jwt.sign(
    { id: userId, role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m' }
  );
};

// ── Refresh token ────────────────────────────────────────
// Long-lived opaque token stored as httpOnly cookie + hashed in DB
const generateRefreshToken = async (userId, req) => {
  const rawToken = crypto.randomBytes(64).toString('hex');
  const tokenHash = await bcrypt.hash(rawToken, 10);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  await RefreshToken.create({
    tokenHash,
    user: userId,
    expiresAt,
    userAgent: req.headers['user-agent'] || '',
    ip: req.ip || '',
  });

  return rawToken;
};

// ── Set refresh token as httpOnly cookie ─────────────────
const setRefreshCookie = (res, rawToken) => {
  res.cookie('refreshToken', rawToken, {
    httpOnly: true,                                        // JS cannot read it
    secure: process.env.NODE_ENV === 'production',         // HTTPS only in prod
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,                      // 7 days in ms
    path: '/',
  });
};

// ── Clear refresh cookie on logout ───────────────────────
const clearRefreshCookie = (res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
};

// ── Send full auth response ──────────────────────────────
const sendAuthResponse = async (user, statusCode, req, res) => {
  const accessToken  = generateAccessToken(user._id, user.role);
  const rawRefresh   = await generateRefreshToken(user._id, req);
  setRefreshCookie(res, rawRefresh);

  res.status(statusCode).json({
    success: true,
    accessToken,
    user,
  });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
  sendAuthResponse,
};
