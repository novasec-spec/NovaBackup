import { registerSchema } from "../validators/auth.validator.js";
import { loginUser } from "../services/login.service.js";
import {
  generateAccessToken,
  generateRefreshToken
} from "../services/jwt.service.js";

export async function login(req, res) {
  try {
    const validated = registerSchema.parse(req.body);

    const user = await loginUser(
      validated.email,
      validated.password
    );

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return res.json({
      success: true,
      message: "Login successful",
      accessToken,
      refreshToken,
      user
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
}
