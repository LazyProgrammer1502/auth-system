const express        = require('express');
const cors           = require('cors');
const helmet         = require('helmet');
const morgan         = require('morgan');
const cookieParser   = require('cookie-parser');
const mongoSanitize  = require('express-mongo-sanitize');
const rateLimit      = require('express-rate-limit');
const swaggerJsdoc   = require('swagger-jsdoc');
const swaggerUi      = require('swagger-ui-express');
require('dotenv').config();

const connectDB      = require('./config/db');
const errorHandler   = require('./middleware/errorHandler');
const authRoutes     = require('./routes/authRoutes');

// Must be required AFTER dotenv.config()
require('./config/passport');

connectDB();

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

// ── Security ─────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false })); // disable CSP for Swagger UI
app.use(mongoSanitize());
app.use(cors({
  origin: allowedOrigins,
  credentials: true, // required for cookies
}));

// ── Rate limiting ─────────────────────────────────────────
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests.' },
}));

app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts.' },
}));

app.use('/api/auth/forgot-password', rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many reset attempts.' },
}));

// ── Parsing ───────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ── Swagger ───────────────────────────────────────────────
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Auth System API',
      version: '1.0.0',
      description: `
## Production-grade authentication API

Features:
- **JWT** with access + refresh token rotation
- **Google OAuth 2.0** via Passport.js
- **Forgot/reset password** via secure email links
- **httpOnly cookies** for refresh tokens (XSS-proof)

### How to authenticate in Swagger
1. Call \`POST /api/auth/login\` to get an \`accessToken\`
2. Click **Authorize** (top right) and paste: \`Bearer <accessToken>\`
3. Protected routes will now work
      `,
    },
    servers: [{ url: 'http://localhost:5002', description: 'Development' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth',  description: 'Register, login, logout, profile, password' },
      { name: 'OAuth', description: 'Google OAuth 2.0 flow' },
    ],
  },
  apis: ['./routes/*.js'],
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Auth System API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
}));

// JSON spec endpoint (useful for Postman import)
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ── Health check ──────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({
  success: true,
  message: 'Auth API running 🚀',
  docs: '/api-docs',
  env: process.env.NODE_ENV,
}));

app.use('*', (req, res) => res.status(404).json({ success: false, message: `${req.originalUrl} not found` }));
app.use(errorHandler);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`🚀 Auth server on port ${PORT}`);
  console.log(`📚 Swagger docs: http://localhost:${PORT}/api-docs`);
});
