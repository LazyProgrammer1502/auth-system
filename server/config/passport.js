const passport      = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User           = require('../models/User');

passport.use(new GoogleStrategy(
  {
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  process.env.GOOGLE_CALLBACK_URL,
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email  = profile.emails?.[0]?.value;
      const avatar = profile.photos?.[0]?.value;

      // Find existing user by Google ID first, then by email
      let user = await User.findOne({ googleId: profile.id });

      if (!user && email) {
        user = await User.findOne({ email });
        if (user) {
          // Existing email user — link their Google account
          user.googleId = profile.id;
          if (!user.avatar && avatar) user.avatar = avatar;
          await user.save();
        }
      }

      if (!user) {
        // Brand new user via Google
        user = await User.create({
          googleId:   profile.id,
          name:       profile.displayName,
          email,
          avatar:     avatar || '',
          isVerified: true, // Google already verified the email
          password:   undefined,
        });
      }

      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

// Not using session-based auth — just need these for passport internals
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
