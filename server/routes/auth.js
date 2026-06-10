const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");
const { v4: uuidv4 } = require("uuid");

const { getDB, saveDatabase } = require("../database/db");
const { sendOTP, sendSecurityAlert } = require("../utils/mailer");
const { analyzeLoginRisk, logSecurityEvent } = require("../utils/securityAnalyzer");
const { generateFingerprint, parseDeviceInfo } = require("../utils/deviceFingerprint");
const { logSecurityEvent: logEvent } = require("../utils/logger");
const { authLimiter, otpLimiter, faceAuthLimiter } = require("../middleware/rateLimiter");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// In-memory storage for OTPs (will be moved to DB in production)
const otpStorage = {};
const resendCooldown = {};

// Send OTP
router.post("/send-otp", otpLimiter, async (req, res) => {
  try {
    const { email, type = "login" } = req.body;
    const ip = req.ip || req.connection.remoteAddress;
    const db = getDB();

    if (!email) {
      return res.status(400).json({ success: false, message: "Email required" });
    }

    // Check cooldown
    const lastSent = resendCooldown[email];
    if (lastSent && Date.now() - lastSent < 30000) {
      return res.status(429).json({
        success: false,
        message: "Please wait 30 seconds before requesting another OTP"
      });
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false
    });

    const hashedOTP = await bcrypt.hash(otp, 10);

    otpStorage[email] = {
      otp: hashedOTP,
      expiresAt: Date.now() + 5 * 60 * 1000,
      type
    };

    resendCooldown[email] = Date.now();

    await sendOTP(email, otp, type);

    logEvent(`OTP sent to ${email} from ${ip}`);

    res.json({
      success: true,
      message: "OTP sent successfully"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Failed to send OTP"
    });
  }
});

// Verify OTP and login/register
router.post("/verify-otp", authLimiter, async (req, res) => {
  try {
    const { email, otp, password, name, registerFace = false } = req.body;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers["user-agent"];
    const db = getDB();

    // Check OTP
    const record = otpStorage[email];
    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Request a new one."
      });
    }

    if (Date.now() > record.expiresAt) {
      delete otpStorage[email];
      return res.status(400).json({
        success: false,
        message: "OTP expired. Request a new one."
      });
    }

    const validOTP = await bcrypt.compare(otp, record.otp);
    if (!validOTP) {
      // Log failed attempt
      const { v4: uuidv4 } = require("uuid");
      const attemptId = uuidv4();
      db.run(`
        INSERT INTO failed_attempts (id, email, ip, attempt_type, timestamp)
        VALUES ('${attemptId}', '${email}', '${ip}', 'otp', datetime('now'))
      `);
      saveDatabase();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }

    delete otpStorage[email];

    // Check if user exists
    const userQuery = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
    let user = userQuery[0]?.values[0];

    const fingerprint = generateFingerprint(userAgent, ip, req.headers["accept-language"]);
    const deviceInfo = parseDeviceInfo(userAgent);

    // Risk analysis
    const riskAnalysis = await analyzeLoginRisk(email, ip, userAgent, fingerprint);

    if (riskAnalysis.riskScore > 80) {
      await sendSecurityAlert(email, "Suspicious Login Attempt", 
        `Risk score: ${riskAnalysis.riskScore}. Reasons: ${riskAnalysis.reasons.join(", ")}`);
    }

    if (!user) {
      // Register new user
      const userId = uuidv4();
      const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

      db.run(`
        INSERT INTO users (id, email, password, provider, verified, created_at, trust_score)
        VALUES ('${userId}', '${email}', ${hashedPassword ? `'${hashedPassword}'` : 'NULL'}, 
                'email', 1, datetime('now'), ${Math.max(0, 100 - riskAnalysis.riskScore)})
      `);
      
      user = [userId, email, hashedPassword, 'email', null, 0, 1, 'user', new Date().toISOString(), null, null, 100];
      saveDatabase();
    }

    // Log login attempt
    const logId = uuidv4();
    db.run(`
      INSERT INTO login_logs (id, email, ip, country, city, device, browser, os, fingerprint, success, risk_score, timestamp)
      VALUES ('${logId}', '${email}', '${ip}', ${riskAnalysis.geo ? `'${riskAnalysis.geo.country}'` : 'NULL'},
              ${riskAnalysis.geo ? `'${riskAnalysis.geo.city}'` : 'NULL'},
              '${deviceInfo.device}', '${deviceInfo.browser}', '${deviceInfo.os}', 
              '${fingerprint}', 1, ${riskAnalysis.riskScore}, datetime('now'))
    `);

    // Update user last login
    db.run(`
      UPDATE users SET last_login = datetime('now'), last_ip = '${ip}', trust_score = ${Math.max(0, 100 - riskAnalysis.riskScore)}
      WHERE email = '${email}'
    `);

    saveDatabase();

    // Generate JWT
    const token = jwt.sign(
      { email, id: user[0], role: user[7] },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Store session
    const sessionId = uuidv4();
    db.run(`
      INSERT INTO sessions (id, user_id, token, fingerprint, ip, device, expires_at, created_at)
      VALUES ('${sessionId}', '${user[0]}', '${token}', '${fingerprint}', '${ip}', 
              '${deviceInfo.device}', datetime('now', '+7 days'), datetime('now'))
    `);
    saveDatabase();

    logEvent(`Successful login: ${email} from ${ip} (Risk: ${riskAnalysis.riskScore})`);

    res.json({
      success: true,
      token,
      requiresFaceVerification: registerFace || riskAnalysis.requiresFaceID,
      riskScore: riskAnalysis.riskScore,
      message: "Authentication successful"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Verification failed"
    });
  }
});

// Email/Password Login
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const ip = req.ip || req.connection.remoteAddress;
    const db = getDB();

    const userQuery = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
    const user = userQuery[0]?.values[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const validPassword = await bcrypt.compare(password, user[2]);
    if (!validPassword) {
      // Log failed attempt
      const { v4: uuidv4 } = require("uuid");
      db.run(`
        INSERT INTO failed_attempts (id, email, ip, attempt_type, timestamp)
        VALUES ('${uuidv4()}', '${email}', '${ip}', 'password', datetime('now'))
      `);
      saveDatabase();

      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Send OTP for 2FA
    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false
    });

    const hashedOTP = await bcrypt.hash(otp, 10);
    otpStorage[email] = {
      otp: hashedOTP,
      expiresAt: Date.now() + 5 * 60 * 1000,
      type: "login"
    };

    await sendOTP(email, otp, "login");

    res.json({
      success: true,
      requiresOTP: true,
      message: "OTP sent to your email"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Login failed"
    });
  }
});

// Register Face ID
router.post("/register-face", verifyToken, faceAuthLimiter, async (req, res) => {
  try {
    const { faceDescriptor } = req.body;
    const email = req.user.email;
    const db = getDB();

    if (!faceDescriptor || !Array.isArray(faceDescriptor)) {
      return res.status(400).json({
        success: false,
        message: "Valid face descriptor required"
      });
    }

    db.run(`
      UPDATE users 
      SET face_descriptor = '${JSON.stringify(faceDescriptor)}', face_registered = 1
      WHERE email = '${email}'
    `);
    saveDatabase();

    logEvent(`Face ID registered for ${email}`);

    res.json({
      success: true,
      message: "Face ID registered successfully"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Face registration failed"
    });
  }
});

// Verify Face ID
router.post("/verify-face", verifyToken, faceAuthLimiter, async (req, res) => {
  try {
    const { faceDescriptor } = req.body;
    const email = req.user.email;
    const db = getDB();

    const userQuery = db.exec(`SELECT face_descriptor FROM users WHERE email = '${email}'`);
    const savedDescriptor = userQuery[0]?.values[0]?.[0];

    if (!savedDescriptor) {
      return res.status(400).json({
        success: false,
        message: "No face registered for this account"
      });
    }

    // Calculate Euclidean distance
    const saved = JSON.parse(savedDescriptor);
    let distance = 0;
    for (let i = 0; i < saved.length; i++) {
      distance += Math.pow(saved[i] - faceDescriptor[i], 2);
    }
    distance = Math.sqrt(distance);

    const isMatch = distance < 0.45;

    if (isMatch) {
      logEvent(`Face verification success for ${email}`);
      res.json({
        success: true,
        message: "Face verified successfully"
      });
    } else {
      logEvent(`Face verification failed for ${email} (Distance: ${distance})`);
      res.status(401).json({
        success: false,
        message: "Face verification failed"
      });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Face verification failed"
    });
  }
});

// Get user profile
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const db = getDB();
    const userQuery = db.exec(`
      SELECT id, email, provider, face_registered, verified, role, created_at, last_login, trust_score 
      FROM users WHERE email = '${req.user.email}'
    `);
    
    const user = userQuery[0]?.values[0];
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user: {
        id: user[0],
        email: user[1],
        provider: user[2],
        faceRegistered: user[3] === 1,
        verified: user[4] === 1,
        role: user[5],
        createdAt: user[6],
        lastLogin: user[7],
        trustScore: user[8]
      }
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch profile"
    });
  }
});

// Get login history
router.get("/login-history", verifyToken, async (req, res) => {
  try {
    const db = getDB();
    const logsQuery = db.exec(`
      SELECT ip, country, city, device, browser, os, success, risk_score, timestamp
      FROM login_logs 
      WHERE email = '${req.user.email}'
      ORDER BY timestamp DESC
      LIMIT 20
    `);

    const logs = logsQuery[0]?.values.map(log => ({
      ip: log[0],
      country: log[1],
      city: log[2],
      device: log[3],
      browser: log[4],
      os: log[5],
      success: log[6] === 1,
      riskScore: log[7],
      timestamp: log[8]
    })) || [];

    res.json({
      success: true,
      logs
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch login history"
    });
  }
});

// Logout
router.post("/logout", verifyToken, async (req, res) => {
  try {
    const db = getDB();
    db.run(`DELETE FROM sessions WHERE token = '${req.token}'`);
    saveDatabase();

    res.json({
      success: true,
      message: "Logged out successfully"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Logout failed"
    });
  }
});

module.exports = router;
