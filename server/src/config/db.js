import initSqlJs from "sql.js";
import fs from "fs";

const SQL = await initSqlJs();

const DB_FILE = "./src/database/database.sqlite";

let db;

if (fs.existsSync(DB_FILE)) {
  const fileBuffer = fs.readFileSync(DB_FILE);
  db = new SQL.Database(fileBuffer);
} else {
  db = new SQL.Database();

  const schema = fs.readFileSync(
    "./src/database/schema.sql",
    "utf-8"
  );

  db.run(schema);

  saveDatabase();
}

export function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_FILE, buffer);
}

export default db;
