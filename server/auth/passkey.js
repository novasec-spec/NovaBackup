import express from "express";

import {
  generateRegistrationOptions,
  verifyRegistrationResponse,

  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";

import { getDB, saveDB } from "../db.js";
import { signToken } from "../utils/jwt.js";
import crypto from "crypto";


const router = express.Router();


// temporary challenge store
const challenges = new Map();

const createUserID = (email) => {
  return crypto.createHash("sha256").update(email).digest();
};
// ==========================
// BEGIN PASSKEY REGISTER
// ==========================
router.post("/register/options", (req, res) => {
  const { email } = req.body;

  const userID = createUserID(email);

  const options = generateRegistrationOptions({
    rpName: "novasec",
    rpID: "localhost",

    userID,
    userName: email,

    attestationType: "none",

    authenticatorSelection: {
      residentKey: "required",
      userVerification: "preferred",
    },
  });

  challenges.set(email, options.challenge);

  res.json(options);
});

// ==========================
// VERIFY PASSKEY REGISTER
// ==========================
router.post("/register/verify", async (req, res) => {
  try {
    const { email, credential } = req.body;

    const expectedChallenge = challenges.get(email);

    const verification = await verifyRegistrationResponse({
      response: credential,

      expectedChallenge,
      expectedOrigin: "http://127.0.0.1:5000",
      expectedRPID: "localhost",
    });

    if (!verification.verified) {
      return res.status(400).json({ error: "Registration failed" });
    }

    const {
      credentialID,
      credentialPublicKey,
      counter,
    } = verification.registrationInfo;

    const db = getDB();

    db.run(
      `
      UPDATE users
      SET
        user_id = ?,
        credential_id = ?,
        public_key = ?,
        counter = ?
      WHERE email = ?
      `,
      [
        Buffer.from(createUserID(email)).toString("base64"),
        Buffer.from(credentialID).toString("base64"),
        Buffer.from(credentialPublicKey).toString("base64"),
        counter,
        email,
      ]
    );

    saveDB();

    res.json({ success: true });

  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "Passkey registration failed" });
  }
});

// ==========================
// BEGIN LOGIN
// ==========================
router.post("/login/options", (req, res) => {
  const { email } = req.body;

  const db = getDB();

  const result = db.exec(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (!result.length) {
    return res.status(404).json({ error: "User not found" });
  }

  const user = result[0].values[0];

  const credentialID = user[5]; // credential_id

  if (!credentialID) {
    return res.status(400).json({
      error: "PASSKEY_NOT_REGISTERED",
    });
  }

  const options = generateAuthenticationOptions({
    rpID: "localhost",

    allowCredentials: [
      {
        id: Buffer.from(credentialID, "base64"),
        type: "public-key",
      },
    ],

    userVerification: "preferred",
  });

  challenges.set(email, options.challenge);

  res.json(options);
});
// ==========================
// VERIFY LOGIN
// ==========================
router.post("/login/verify", async (req, res) => {
  try {
    const { email, credential } = req.body;

    const db = getDB();

    const result = db.exec(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (!result.length) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = result[0].values[0];

    const verification = await verifyAuthenticationResponse({
      response: credential,

      expectedChallenge: challenges.get(email),

      expectedOrigin: "http://127.0.0.1:5000",
      expectedRPID: "localhost",

      authenticator: {
        credentialID: Buffer.from(user[5], "base64"),
        credentialPublicKey: Buffer.from(user[6], "base64"),
        counter: user[7],
      },
    });

    if (!verification.verified) {
      return res.status(401).json({
        error: "Passkey login failed",
      });
    }

    const newCounter = verification.authenticationInfo.newCounter;

    db.run(
      `UPDATE users SET counter = ? WHERE email = ?`,
      [newCounter, email]
    );

    saveDB();

    const token = signToken({ email });

    res.json({
      success: true,
      token,
    });

  } catch (e) {
    console.log(e);
    res.status(500).json({
      error: "Passkey verification failed",
    });
  }
});

export default router;
