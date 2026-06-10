import Otp from "../models/Otp.js";
import { generateOTP } from "../utils/otp.js";
import { sendEmail } from "../utils/mailer.js";

// SEND OTP
export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const otp = generateOTP();

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.deleteMany({ email });

    await Otp.create({
      email,
      otp,
      expiresAt,
    });

    await sendEmail(email, "NovaSec OTP Code", `Your OTP is ${otp}`);

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// VERIFY OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const record = await Otp.findOne({ email, otp });

    if (!record) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    await Otp.deleteOne({ email, otp });

    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
