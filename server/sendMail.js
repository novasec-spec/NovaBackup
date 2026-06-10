const transporter = require("./mailer");

async function sendMail() {
  try {
    const info = await transporter.sendMail({
      from: '"Kenya Cloud System" <johnmunga12294@gmail.com>',
      to: "johnmunga.com@gmail.com",
      subject: "Test Email ✔",
      text: "Hello! This is a real Nodemailer email (no Ethereal)."
    });

    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Error sending email:", err);
  }
}

sendMail();
