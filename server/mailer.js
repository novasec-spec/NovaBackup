const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "johnmunga12294@gmail.com",
    pass: "sywa ujfx udhw msvo"
  }
});

module.exports = transporter;
