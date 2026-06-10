const express = require("express");

const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} = require("@simplewebauthn/server");

const { isoUint8Array } =
  require("@simplewebauthn/server/helpers");

const router = express.Router();

const users = {};


// ======================
// REGISTER OPTIONS
// ======================
router.post("/register/options", async (req, res) => {

  const { email } = req.body;

  const options = await generateRegistrationOptions({
    rpName: "True Vote Security",
    rpID: "localhost",

    userID: isoUint8Array.fromUTF8String(email),
    userName: email,

    timeout: 60000,
    attestationType: "none",

    authenticatorSelection: {
      residentKey: "required",
      userVerification: "preferred"
    }
  });

  users[email] = {
    currentChallenge: options.challenge
  };

  res.json(options);
});


// ======================
// REGISTER VERIFY
// ======================
router.post("/register/verify", async (req, res) => {

  const { email, credential } = req.body;

  const user = users[email];

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "User session missing"
    });
  }

  const verification =
    await verifyRegistrationResponse({
      response: credential,
      expectedChallenge: user.currentChallenge,
      expectedOrigin: "http://localhost:5173",
      expectedRPID: "localhost"
    });

  if (verification.verified) {

    const info =
      verification.registrationInfo;

    user.passkey = {
      credentialID: isoUint8Array.toBase64URL(
        info.credentialID
      ),
      credentialPublicKey:
        isoUint8Array.toBase64URL(
          info.credentialPublicKey
        ),
      counter: info.counter
    };

    return res.json({
      success: true,
      message: "Passkey Registered"
    });
  }

  res.status(400).json({
    success: false,
    message: "Registration failed"
  });
});


// ======================
// LOGIN OPTIONS
// ======================
router.post("/login/options", async (req, res) => {

  const { email } = req.body;

  const user = users[email];

  if (!user || !user.passkey) {
    return res.status(400).json({
      success: false,
      message: "No passkey found"
    });
  }

  const options =
    await generateAuthenticationOptions({
      rpID: "localhost",
      userVerification: "preferred",

      allowCredentials: [
        {
          id: Buffer.from(
            user.passkey.credentialID,
            "base64url"
          ),
          type: "public-key"
        }
      ]
    });

  user.currentChallenge = options.challenge;

  res.json(options);
});


// ======================
// LOGIN VERIFY
// ======================
router.post("/login/verify", async (req, res) => {

  const { email, credential } = req.body;

  const user = users[email];

  if (!user || !user.passkey) {
    return res.status(400).json({
      success: false,
      message: "No passkey found"
    });
  }

  const verification =
    await verifyAuthenticationResponse({
      response: credential,

      expectedChallenge: user.currentChallenge,
      expectedOrigin: "http://localhost:5173",
      expectedRPID: "localhost",

      authenticator: {
        credentialID: Buffer.from(
          user.passkey.credentialID,
          "base64url"
        ),

        credentialPublicKey:
          Buffer.from(
            user.passkey.credentialPublicKey,
            "base64url"
          ),

        counter: user.passkey.counter
      }
    });

  if (verification.verified) {
    return res.json({
      success: true,
      message: "Passkey Login Success"
    });
  }

  res.status(400).json({
    success: false,
    message: "Passkey Login Failed"
  });
});

module.exports = router;
