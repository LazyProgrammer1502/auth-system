const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── Base HTML wrapper ────────────────────────────────────
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 40px 20px; }
    .card { max-width: 480px; margin: 0 auto; background: white; border-radius: 16px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .logo { font-size: 24px; font-weight: 700; color: #2563eb; margin-bottom: 24px; }
    h1 { font-size: 20px; font-weight: 600; color: #111827; margin: 0 0 12px; }
    p { font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 20px; }
    .btn { display: inline-block; background: #2563eb; color: white !important; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 600; font-size: 15px; }
    .footer { margin-top: 32px; font-size: 13px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 20px; }
    .code { background: #f3f4f6; border-radius: 8px; padding: 16px; font-family: monospace; font-size: 14px; color: #111827; word-break: break-all; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">🔐 AuthSystem</div>
    ${content}
    <div class="footer">
      You received this email because you have an account on AuthSystem.<br>
      If you didn't request this, you can safely ignore it.
    </div>
  </div>
</body>
</html>`;

// ── Welcome email ────────────────────────────────────────
const sendWelcomeEmail = async ({ to, name }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Welcome to AuthSystem 🎉',
    html: baseTemplate(`
      <h1>Welcome, ${name}!</h1>
      <p>Your account has been created successfully. You can now log in and explore the dashboard.</p>
      <a class="btn" href="${process.env.CLIENT_URL}/login">Go to Dashboard</a>
    `),
  });
};

// ── Password reset email ─────────────────────────────────
const sendPasswordResetEmail = async ({ to, name, resetToken }) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Reset your password',
    html: baseTemplate(`
      <h1>Password reset request</h1>
      <p>Hi ${name}, we received a request to reset your password. Click the button below to choose a new one.</p>
      <a class="btn" href="${resetUrl}">Reset password</a>
      <p style="margin-top:20px">Or copy this link:</p>
      <div class="code">${resetUrl}</div>
      <p>This link expires in <strong>1 hour</strong>. If you didn't request a reset, no action is needed.</p>
    `),
  });
};

// ── Password changed confirmation ────────────────────────
const sendPasswordChangedEmail = async ({ to, name }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Your password was changed',
    html: baseTemplate(`
      <h1>Password changed</h1>
      <p>Hi ${name}, your password was successfully changed.</p>
      <p>If you didn't make this change, please reset your password immediately and contact support.</p>
      <a class="btn" href="${process.env.CLIENT_URL}/forgot-password">Reset password now</a>
    `),
  });
};

module.exports = { sendWelcomeEmail, sendPasswordResetEmail, sendPasswordChangedEmail };
