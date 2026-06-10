const fs = require("fs");
const path = require("path");

const logDir = path.join(__dirname, "../logs");

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const logSecurityEvent = (message) => {
  const time = new Date().toISOString();
  const log = `[${time}] ${message}\n`;
  
  fs.appendFileSync(path.join(logDir, "security.log"), log);
  console.log(`[SECURITY] ${message}`);
};

const logAuthEvent = (message) => {
  const time = new Date().toISOString();
  const log = `[${time}] ${message}\n`;
  
  fs.appendFileSync(path.join(logDir, "auth.log"), log);
};

module.exports = { logSecurityEvent, logAuthEvent };
