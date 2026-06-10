import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4: uuidv4 } from "uuid";

app.post("/login", async (req, res) => {

  const {
    username,
    password,
    device,
    ip
  } = req.body;

  const snapshot =
    await get(ref(db, "admins"));

  const admins = snapshot.val();

  let matchedAdmin = null;

  for (const key in admins) {

    if (
      admins[key].username === username
    ) {

      matchedAdmin = admins[key];
      break;
    }
  }

  if (!matchedAdmin) {

    return res
      .status(401)
      .json({
        error: "Invalid credentials"
      });
  }

  if (matchedAdmin.locked) {

    return res
      .status(403)
      .json({
        error: "Account locked"
      });
  }

  const valid =
    await bcrypt.compare(
      password,
      matchedAdmin.passwordHash
    );

  if (!valid) {

    matchedAdmin.failedAttempts++;

    if (
      matchedAdmin.failedAttempts >= 5
    ) {

      matchedAdmin.locked = true;
    }

    return res
      .status(401)
      .json({
        error: "Wrong password"
      });
  }

  // RESET FAILED ATTEMPTS
  matchedAdmin.failedAttempts = 0;

  // CREATE SESSION
  const sessionId = uuidv4();

  const token = jwt.sign(
    {
      username
    },
    "SECRET_KEY",
    {
      expiresIn: "1h"
    }
  );

  await set(
    ref(db, `sessions/${sessionId}`),
    {
      admin: username,
      createdAt: Date.now(),
      expiresAt:
        Date.now() + 3600000,
      ip,
      device
    }
  );

  // ACTIVITY LOG
  await set(
    ref(
      db,
      `activityLogs/${Date.now()}`
    ),
    {
      admin: username,
      action: "LOGIN_SUCCESS",
      timestamp: Date.now(),
      ip
    }
  );

  res.json({
    success: true,
    token
  });
});
