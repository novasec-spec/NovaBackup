const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "auth.db");
let db;

const initializeDatabase = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();

    // Users table
    db.run(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        password TEXT,
        provider TEXT DEFAULT 'email',
        face_descriptor TEXT,
        face_registered INTEGER DEFAULT 0,
        verified INTEGER DEFAULT 0,
        role TEXT DEFAULT 'user',
        created_at TEXT,
        last_login TEXT,
        last_ip TEXT,
        trust_score INTEGER DEFAULT 100
      )
    `);

    // Login logs table
    db.run(`
      CREATE TABLE login_logs (
        id TEXT PRIMARY KEY,
        email TEXT,
        ip TEXT,
        country TEXT,
        city TEXT,
        device TEXT,
        browser TEXT,
        os TEXT,
        fingerprint TEXT,
        success INTEGER,
        risk_score INTEGER,
        failure_reason TEXT,
        timestamp TEXT
      )
    `);

    // Sessions table
    db.run(`
      CREATE TABLE sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        token TEXT,
        fingerprint TEXT,
        ip TEXT,
        device TEXT,
        expires_at TEXT,
        created_at TEXT
      )
    `);

    // Failed attempts table
    db.run(`
      CREATE TABLE failed_attempts (
        id TEXT PRIMARY KEY,
        email TEXT,
        ip TEXT,
        attempt_type TEXT,
        timestamp TEXT
      )
    `);

    // Security events table
    db.run(`
      CREATE TABLE security_events (
        id TEXT PRIMARY KEY,
        event_type TEXT,
        severity TEXT,
        email TEXT,
        ip TEXT,
        details TEXT,
        timestamp TEXT
      )
    `);

    saveDatabase();
  }
};

const saveDatabase = () => {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
};

const getDB = () => db;

module.exports = {
  initializeDatabase,
  getDB,
  saveDatabase
};
