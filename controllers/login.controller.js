import { login } from "../services/login.service.js";

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

export const loginArtist = async (req, res) => {
  try {
    const { accessToken, refreshToken, artist } = await login({
      identifier: req.body.identifier,
      password: req.body.password,
      ip: req.ip,
    });

    res.cookie("access_token", accessToken, {
      ...cookieBase,
      path: "/",
      maxAge: process.env.ACCESS_TTL * 1000,
    });
    res.cookie("refresh_token", refreshToken, {
      ...cookieBase,
      path: "/api/v1/auth",
      maxAge: process.env.SESSION_TTL * 1000,
    });

    return res
      .status(200)
      .json({ success: true, message: "Login successful", data: artist });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};
