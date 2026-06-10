import db from "../config/db.js";
import { verifyPassword } from "./password.service.js";

export async function loginUser(email, password) {
  const result = db.exec(
    `SELECT * FROM users WHERE email='${email}'`
  );

  if (!result.length || !result[0].values.length) {
    throw new Error("Invalid credentials");
  }

  const user = result[0].values[0];

  const [id, dbEmail, dbPassword, verified, role] = user;

  const isValid = await verifyPassword(dbPassword, password);

  if (!isValid) {
    throw new Error("Invalid credentials");
  }

  return {
    id,
    email: dbEmail,
    role
  };
}
