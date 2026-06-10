import bcrypt from "bcryptjs";
const hash =
  "$2b$10$S8vpaEimmjbiO6TXlVfIi.ursi5YezKJt3mE50n5StosfoDs6vZ56";

const password = "Munga12294<>";

bcrypt.compare(password, hash, function (err, result) {
  console.log(result); // true or false
});
