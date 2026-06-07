# 🔐 Auth System — JWT + Google OAuth + Refresh Tokens

[![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com/atlas)
[![Passport](https://img.shields.io/badge/Passport.js-Google_OAuth-34E27A?style=flat-square)](http://www.passportjs.org)

[**Live Demo →**](https://auth-system-zeta-ten.vercel.app) &nbsp;|&nbsp; [**API Docs →**](https://auth-system-p82f.onrender.com/api-docs)

A production-ready authentication system with JWT access/refresh tokens, Google OAuth, and secure password reset.

---

## ✨ Features

- **JWT Authentication** — access token (15min) + refresh token (7 days)
- **Refresh token rotation** — each token can only be used once, new one issued on every refresh
- **httpOnly cookies** — refresh token never accessible to JavaScript (XSS-proof)
- **Google OAuth 2.0** — sign in with Google via Passport.js
- **Forgot/reset password** — secure crypto token sent via email, expires in 1 hour
- **Input validation** — express-validator on every route
- **Rate limiting** — strict limits on login and forgot-password routes
- **Swagger UI** — interactive API docs at `/api-docs`
- **Avatar upload** — Cloudinary image upload

---

## 🛠 Tech Stack

| Layer        | Technology                 |
| ------------ | -------------------------- |
| **Backend**  | Node.js, Express.js        |
| **Auth**     | JWT, bcryptjs, Passport.js |
| **OAuth**    | Google OAuth 2.0           |
| **Database** | MongoDB Atlas, Mongoose    |
| **Email**    | Nodemailer (Gmail SMTP)    |
| **Uploads**  | Cloudinary                 |
| **Docs**     | Swagger UI (swagger-jsdoc) |
| **Frontend** | React 18, Tailwind CSS     |

---

## 📡 API Reference

| Method | Endpoint                          | Auth   | Description                                |
| ------ | --------------------------------- | ------ | ------------------------------------------ |
| POST   | `/api/auth/register`              | —      | Register new user                          |
| POST   | `/api/auth/login`                 | —      | Login, get access token + refresh cookie   |
| POST   | `/api/auth/refresh`               | Cookie | Rotate refresh token, get new access token |
| POST   | `/api/auth/logout`                | ✅     | Revoke all refresh tokens                  |
| GET    | `/api/auth/me`                    | ✅     | Get current user                           |
| PUT    | `/api/auth/me`                    | ✅     | Update name                                |
| PUT    | `/api/auth/avatar`                | ✅     | Upload avatar                              |
| PUT    | `/api/auth/change-password`       | ✅     | Change password                            |
| POST   | `/api/auth/forgot-password`       | —      | Send reset email                           |
| POST   | `/api/auth/reset-password/:token` | —      | Reset password                             |
| GET    | `/api/auth/google`                | —      | Start Google OAuth                         |
| GET    | `/api/auth/google/callback`       | —      | Google OAuth callback                      |

Full interactive docs at **`/api-docs`**.

---

## 🚀 Local Setup

```bash
cd server && npm install
cp .env.example .env   # fill in all values
npm run dev            # :5002

cd ../client && npm install
npm run dev            # :5173
```

---

## 👨‍💻 Author

**Muhammad Faizan** — [Portfolio](https://muhammad-faizan-portfolio.vercel.app) · [GitHub](https://github.com/LazyProgrammer1502)
