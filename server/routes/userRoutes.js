const express = require("express");

const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard", verifyToken, (req, res) => {

  res.json({
    success: true,
    message: "Welcome to Kenya Cloud Dashboard",
    user: req.user
  });

});

module.exports = router;
