const express = require("express");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const GitHubStrategy = require("passport-github2").Strategy;
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { getDB, saveDatabase } = require("../database/db");

const router = express.Router();

// Google OAuth
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/api/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  const db = getDB();
  const email = profile.emails[0].value;
  
  let userQuery = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
  let user = userQuery[0]?.values[0];

  if (!user) {
    const userId = uuidv4();
    db.run(`
      INSERT INTO users (id, email, provider, verified, created_at)
      VALUES ('${userId}', '${email}', 'google', 1, datetime('now'))
    `);
    saveDatabase();
    user = [userId, email, null, 'google', null, 1, 1, 'user', new Date().toISOString(), null, null, 100];
  }

  const token = jwt.sign(
    { email, id: user[0], role: user[7] },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  done(null, { token, user });
}));

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/google/callback", 
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${req.user.token}`);
  }
);

// GitHub OAuth
passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: "/api/auth/github/callback"
}, async (accessToken, refreshToken, profile, done) => {
  const db = getDB();
  const email = profile.emails?.[0]?.value || `${profile.username}@github.user`;
  
  let userQuery = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
  let user = userQuery[0]?.values[0];

  if (!user) {
    const userId = uuidv4();
    db.run(`
      INSERT INTO users (id, email, provider, verified, created_at)
      VALUES ('${userId}', '${email}', 'github', 1, datetime('now'))
    `);
    saveDatabase();
    user = [userId, email, null, 'github', null, 1, 1, 'user', new Date().toISOString(), null, null, 100];
  }

  const token = jwt.sign(
    { email, id: user[0], role: user[7] },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  done(null, { token, user });
}));

router.get("/github", passport.authenticate("github", { scope: ["user:email"] }));

router.get("/github/callback", 
  passport.authenticate("github", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${req.user.token}`);
  }
);

module.exports = router;
