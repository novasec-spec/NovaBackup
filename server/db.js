import initSqlJs from "sql.js";
import fs from "fs";

let db;

export const initDB = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync("store/users.sqlite")) {
    const file = fs.readFileSync("store/users.sqlite");
    db = new SQL.Database(file);
  } else {
    db = new SQL.Database();

    db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  password TEXT,
  oauth_provider TEXT,

  user_id TEXT,
  credential_id TEXT,
  public_key TEXT,
  counter INTEGER DEFAULT 0,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);
   
    saveDB();
  }
};

export const getDB = () => db;

export const saveDB = () => {
  const data = db.export();
  fs.writeFileSync("store/users.sqlite", Buffer.from(data));
};
