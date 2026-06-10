import bcrypt from "bcryptjs";
import { ref, get, set } from "firebase/database";
import { db } from "./src/firebase.js";

async function initializeAdmin() {

  const snapshot = await get(ref(db, "admins"));

  if (!snapshot.exists()) {

    const password = "Admin@123";

    const hashedPassword =
      await bcrypt.hash(password, 12);

    await set(ref(db, "admins/admin1"), {
      username: "superadmin",
      passwordHash: hashedPassword,
      role: "superadmin",
      createdAt: Date.now(),
      failedAttempts: 0,
      locked: false,
      otpEnabled: true
    });

    console.log("Admin initialized");
  }
}

initializeAdmin();
