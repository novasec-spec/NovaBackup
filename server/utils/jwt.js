import jwt from "jsonwebtoken";

const SECRET = "3jwtXzDHyMfv7GalmapPeNw7xd1/Y8x+A9eg5hyrBgI=";

export const signToken = (payload) => {
  return jwt.sign(payload, SECRET, { expiresIn: "1h" });
};

export const verifyToken = (token) => {
  return jwt.verify(token, SECRET);
};
