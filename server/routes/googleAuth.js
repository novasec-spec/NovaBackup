const express = require("express");

const passport = require("passport");

const jwt = require("jsonwebtoken");

const router = express.Router();

router.get(

  "/google",

  passport.authenticate("google", {
    scope: ["profile", "email"]
  })

);

router.get(

  "/google/callback",

  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login"
  }),

  async (req, res) => {

    const token = jwt.sign(

      {
        email: req.user.emails[0].value
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d"
      }

    );

    res.redirect(
      `http://localhost:5173/dashboard?token=${token}`
    );

  }

);

module.exports = router;
