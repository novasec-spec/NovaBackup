import express from "express";
import bcrypt from "bcryptjs";
import { getDB, saveDB } from "../db.js";
import { sendOTPEmail } from "../utils/mailer.js";
import { signToken } from "../utils/jwt.js";

const router = express.Router();

const otpStore = new Map();

// REGISTER
router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const db = getDB();

  const hash = await bcrypt.hash(password, 10);

  try {
    db.run("INSERT INTO users (email, password) VALUES (?, ?)", [
      email,
      hash,
    ]);

    saveDB();
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: "User exists" });
  }
});


// LOGIN → SEND OTP
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const db = getDB();

  const result = db.exec("SELECT * FROM users WHERE email = ?", [email]);

  if (!result.length) return res.status(401).json({ error: "Invalid user" });

  const user = result[0].values[0];

  const match = await bcrypt.compare(password, user[2]);
  if (!match) return res.status(401).json({ error: "Wrong password" });

  const otp = Math.floor(100000 + Math.random() * 900000);

  otpStore.set(email, {
    otp,
    expires: Date.now() + 5 * 60 * 1000,
  });

  // send email OTP
  await sendOTPEmail(email, otp);

  res.json({
    success: true,
    otpRequired: true,
  });
});


// VERIFY OTP → LOGIN SUCCESS
router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  const record = otpStore.get(email);

  if (!record) return res.status(400).json({ error: "OTP expired" });

  if (record.expires < Date.now())
    return res.status(400).json({ error: "OTP expired" });

  if (parseInt(otp) !== record.otp)
    return res.status(401).json({ error: "Invalid OTP" });

  otpStore.delete(email);

  const token = signToken({ email });

  res.json({
    success: true,
    token,
  });
});

export default router;
