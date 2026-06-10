import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDB, saveDB } from "./db.js";

const router = express.Router();

const SECRET = "supersecretkey";

// temporary OTP store (in-memory for now)
const otpStore = new Map();


// =====================
// REGISTER
// =====================
router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const db = getDB();

  const hash = await bcrypt.hash(password, 10);

  try {
    db.run(
      "INSERT INTO users (email, password) VALUES (?, ?)",
      [email, hash]
    );

    saveDB();

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: "User already exists" });
  }
});


// =====================
// LOGIN (STEP 1 → SEND OTP)
// =====================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const db = getDB();
  const result = db.exec(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (!result.length) {
    return res.status(401).json({ error: "Invalid email" });
  }

  const user = result[0].values[0];

  const userObj = {
    id: user[0],
    email: user[1],
    password: user[2],
  };

  bcrypt.compare(password, userObj.password, (err, match) => {
    if (!match) {
      return res.status(401).json({ error: "Wrong password" });
    }

    // 🔐 generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000);

    otpStore.set(email, {
      otp,
      expires: Date.now() + 5 * 60 * 1000, // 5 min
    });

    console.log("OTP for", email, "is:", otp);

    // create temporary token
    const otpToken = jwt.sign({ email }, SECRET, {
      expiresIn: "5m",
    });

    res.json({
      success: true,
      otpRequired: true,
      otpToken,
    });
  });
});


// =====================
// VERIFY OTP (STEP 2)
// =====================
router.post("/verify-otp", (req, res) => {
  const { email, otp, otpToken } = req.body;

  try {
    jwt.verify(otpToken, SECRET);

    const record = otpStore.get(email);

    if (!record) {
      return res.status(400).json({ error: "OTP expired" });
    }

    if (record.expires < Date.now()) {
      otpStore.delete(email);
      return res.status(400).json({ error: "OTP expired" });
    }

    if (parseInt(otp) !== record.otp) {
      return res.status(401).json({ error: "Invalid OTP" });
    }

    otpStore.delete(email);

    const finalToken = jwt.sign({ email }, SECRET, {
      expiresIn: "1h",
    });

    res.json({
      success: true,
      token: finalToken,
    });
  } catch (e) {
    res.status(401).json({ error: "Invalid session" });
  }
});

export default router;
