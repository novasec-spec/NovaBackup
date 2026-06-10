const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many authentication requests. Please try again later."
  },
  keyGenerator: (req) => {
    return req.body.email || req.ip;
  }
});

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    message: "Too many OTP requests. Wait 5 minutes."
  }
});

const faceAuthLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many face verification attempts. Try again later."
  }
});

module.exports = { authLimiter, otpLimiter, faceAuthLimiter };
