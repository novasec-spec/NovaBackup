import db, { saveDatabase } from "../config/db.js";
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from "uuid";

export async function createUser(email, password) {

  const existing = db.exec(`
    SELECT * FROM users WHERE email='${email}'
  `);

  if (existing.length > 0) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password);

  const id = uuidv4();

  db.run(`
    INSERT INTO users (
      id,
      email,
      password,
      created_at
    )
    VALUES (
      '${id}',
      '${email}',
      '${hashedPassword}',
      '${new Date().toISOString()}'
    )
  `);

  saveDatabase();

  return {
    id,
    email,
    role: "user"
  };
}
