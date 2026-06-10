import { registerSchema } from "../validators/auth.validator.js";
import { createUser } from "../services/auth.service.js";
import {
  generateAccessToken,
  generateRefreshToken
} from "../services/jwt.service.js";

export async function register(req, res) {

  try {

    const validatedData =
      registerSchema.parse(req.body);

    const user = await createUser(
      validatedData.email,
      validatedData.password
    );

    const accessToken =
      generateAccessToken(user);

    const refreshToken =
      generateRefreshToken(user);

    return res.status(201).json({
      success: true,
      message: "User registered",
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
