import nodemailer from "nodemailer";
async function createAccount() {
  let testAccount = await nodemailer.createTestAccount();

  console.log("Ethereal Email Account:");
  console.log("User:", testAccount.user);
  console.log("Pass:", testAccount.pass);
}

createAccount();
