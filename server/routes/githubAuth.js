const express = require("express");

const passport = require("passport");

const jwt = require("jsonwebtoken");

const router = express.Router();

router.get(

  "/github",

  passport.authenticate("github", {
    scope: ["user:email"]
  })

);

router.get(

  "/github/callback",

  passport.authenticate("github", {
    session: false,
    failureRedirect: "/login"
  }),

  async (req, res) => {

    const token = jwt.sign(

      {
        username: req.user.username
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
