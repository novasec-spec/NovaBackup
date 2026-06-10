const express = require("express");
const { getDB } = require("../database/db");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Get security dashboard data
router.get("/dashboard", verifyToken, requireRole(["admin"]), async (req, res) => {
  try {
    const db = getDB();

    // Recent failed attempts
    const failedQuery = db.exec(`
      SELECT email, ip, attempt_type, timestamp 
      FROM failed_attempts 
      ORDER BY timestamp DESC 
      LIMIT 20
    `);

    // Recent security events
    const eventsQuery = db.exec(`
      SELECT event_type, severity, email, ip, details, timestamp 
      FROM security_events 
      ORDER BY timestamp DESC 
      LIMIT 30
    `);

    // High risk logins
    const highRiskQuery = db.exec(`
      SELECT email, ip, country, device, risk_score, timestamp 
      FROM login_logs 
      WHERE risk_score > 70 
      ORDER BY timestamp DESC 
      LIMIT 20
    `);

    // Active sessions
    const sessionsQuery = db.exec(`
      SELECT s.token, s.ip, s.device, s.created_at, u.email 
      FROM sessions s 
      JOIN users u ON s.user_id = u.id 
      WHERE datetime(s.expires_at) > datetime('now')
    `);

    // Statistics
    const statsQuery = db.exec(`
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM login_logs WHERE success = 1 AND datetime(timestamp) > datetime('now', '-24 hours')) as logins_24h,
        (SELECT COUNT(*) FROM failed_attempts WHERE datetime(timestamp) > datetime('now', '-24 hours')) as failed_24h,
        (SELECT AVG(risk_score) FROM login_logs WHERE datetime(timestamp) > datetime('now', '-24 hours')) as avg_risk
    `);

    res.json({
      success: true,
      data: {
        failedAttempts: failedQuery[0]?.values.map(v => ({
          email: v[0],
          ip: v[1],
          type: v[2],
          timestamp: v[3]
        })) || [],
        securityEvents: eventsQuery[0]?.values.map(v => ({
          type: v[0],
          severity: v[1],
          email: v[2],
          ip: v[3],
          details: v[4],
          timestamp: v[5]
        })) || [],
        highRiskLogins: highRiskQuery[0]?.values.map(v => ({
          email: v[0],
          ip: v[1],
          country: v[2],
          device: v[3],
          riskScore: v[4],
          timestamp: v[5]
        })) || [],
        activeSessions: sessionsQuery[0]?.values.map(v => ({
          token: v[0],
          ip: v[1],
          device: v[2],
          createdAt: v[3],
          email: v[4]
        })) || [],
        stats: statsQuery[0]?.values[0] ? {
          totalUsers: statsQuery[0].values[0][0],
          logins24h: statsQuery[0].values[0][1],
          failed24h: statsQuery[0].values[0][2],
          avgRisk: statsQuery[0].values[0][3]
        } : {}
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch security data"
    });
  }
});

// Revoke user session
router.post("/revoke-session", verifyToken, requireRole(["admin"]), async (req, res) => {
  try {
    const { sessionToken } = req.body;
    const db = getDB();
    
    db.run(`DELETE FROM sessions WHERE token = '${sessionToken}'`);
    saveDatabase();

    res.json({
      success: true,
      message: "Session revoked"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to revoke session"
    });
  }
});

module.exports = router;
