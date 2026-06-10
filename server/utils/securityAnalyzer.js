const geoip = require("geoip-lite");
const { getDB } = require("../database/db");

const analyzeLoginRisk = async (email, ip, userAgent, fingerprint) => {
  let riskScore = 0;
  const reasons = [];
  const db = getDB();

  // Check failed attempts in last 15 minutes
  const failedQuery = db.exec(`
    SELECT COUNT(*) as count FROM failed_attempts 
    WHERE email = '${email}' 
    AND datetime(timestamp) > datetime('now', '-15 minutes')
  `);
  
  const failedCount = failedQuery[0]?.values[0]?.[0] || 0;
  
  if (failedCount > 3) {
    riskScore += 30;
    reasons.push("Multiple failed attempts");
  }

  // Bot detection
  if (userAgent.includes("bot") || userAgent.includes("crawler")) {
    riskScore += 60;
    reasons.push("Bot detected");
  }

  // VPN/Proxy detection (simplified)
  if (ip.startsWith("192.") || ip.startsWith("10.")) {
    riskScore += 5;
  } else {
    riskScore += 20;
    reasons.push("Unusual network");
  }

  // Geolocation risk
  const geo = geoip.lookup(ip);
  if (geo) {
    // High risk countries (example)
    const highRiskCountries = ["RU", "CN", "KP", "IR"];
    if (highRiskCountries.includes(geo.country)) {
      riskScore += 50;
      reasons.push("High risk country");
    }
  }

  // Check if device is new
  const deviceQuery = db.exec(`
    SELECT COUNT(*) as count FROM login_logs 
    WHERE email = '${email}' AND fingerprint = '${fingerprint}'
  `);
  
  const knownDevice = (deviceQuery[0]?.values[0]?.[0] || 0) > 0;
  
  if (!knownDevice) {
    riskScore += 25;
    reasons.push("New device detected");
  }

  // Time-based anomaly (check if login at unusual hour)
  const hour = new Date().getHours();
  if (hour < 6 || hour > 22) {
    riskScore += 15;
    reasons.push("Unusual login time");
  }

  return {
    riskScore: Math.min(riskScore, 100),
    reasons,
    requiresMFA: riskScore > 40,
    requiresFaceID: riskScore > 70,
    geo
  };
};

const logSecurityEvent = (db, eventType, severity, email, ip, details) => {
  const { v4: uuidv4 } = require("uuid");
  const id = uuidv4();
  
  db.run(`
    INSERT INTO security_events (id, event_type, severity, email, ip, details, timestamp)
    VALUES ('${id}', '${eventType}', '${severity}', '${email || ""}', '${ip}', '${details}', datetime('now'))
  `);
  
  require("./logger").logSecurityEvent(`[${severity}] ${eventType}: ${email} - ${details}`);
};

module.exports = { analyzeLoginRisk, logSecurityEvent };
