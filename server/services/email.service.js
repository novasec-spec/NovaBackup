import { transporter } from "../config/mailer.js";

export const sendOtpEmail = async (email, otp) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your OTP Code",
    html: `
      <div style="font-family:Arial">
        <h2>Security Verification</h2>
        <p>Your OTP code is:</p>
        <h1 style="color:#2d89ff">${otp}</h1>
        <p>This code expires in 3 minutes.</p>
      </div>
    `,
  });
};
