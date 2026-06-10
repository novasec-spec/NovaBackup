import express from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import dotenv from "dotenv";
import { Strategy as GitHubStrategy } from "passport-github2";
import { getDB, saveDB } from "../db.js";
import { signToken } from "../utils/jwt.js";

dotenv.config();

const router = express.Router();


// ==========================
// PASSPORT GOOGLE STRATEGY
// ==========================
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,

      callbackURL:
        "http://127.0.0.1:5000/auth/google/callback",
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const db = getDB();

        const email = profile.emails[0].value;

        // check existing user
        const existing = db.exec(
          "SELECT * FROM users WHERE email = ?",
          [email]
        );

        // create if not exists
        if (!existing.length) {
          db.run(
            "INSERT INTO users (email, oauth_provider) VALUES (?, ?)",
            [email, "google"]
          );

          saveDB();
        }

        return done(null, {
          email,
        });
      } catch (e) {
        return done(e, null);
      }
    }
  )
);
// ==========================
// GITHUB STRATEGY
// ==========================
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,

      callbackURL:
        "http://127.0.0.1:5000/auth/github/callback",
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const db = getDB();

        // GitHub email handling
        const email =
          profile.emails?.[0]?.value ||
          `${profile.username}@github.local`;

        const existing = db.exec(
          "SELECT * FROM users WHERE email = ?",
          [email]
        );

        if (!existing.length) {
          db.run(
            "INSERT INTO users (email, oauth_provider) VALUES (?, ?)",
            [email, "github"]
          );

          saveDB();
        }

        return done(null, {
          email,
        });
      } catch (e) {
        return done(e, null);
      }
    }
  )
);

// ==========================
// SERIALIZE
// ==========================
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});


// ==========================
// START GOOGLE LOGIN
// ==========================
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);


// ==========================
// GOOGLE CALLBACK
// ==========================
router.get(
  "/google/callback",

  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),

  (req, res) => {
    const token = signToken({
      email: req.user.email,
    });


res.redirect(
  `novasec://oauth-success?token=${token}`
);
  }
);
// ==========================
// START GITHUB LOGIN
// ==========================
router.get(
  "/github",
  passport.authenticate("github", {
    scope: ["user:email"],
  })
);


// ==========================
// GITHUB CALLBACK
// ==========================
router.get(
  "/github/callback",

  passport.authenticate("github", {
    session: false,
    failureRedirect: "/login",
  }),

  (req, res) => {
    const token = signToken({
      email: req.user.email,
    });


res.redirect(
  `novasec://oauth-success?token=${token}`
);
  }
);

export default router;
