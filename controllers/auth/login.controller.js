import {
  login,
  refresh,
  logout,
  logoutAll,
} from "../../services/auth/login.service.js";

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const setAuthCookies = (res, accessToken, refreshToken) => {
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
};

export const loginArtist = async (req, res) => {
  try {
    const { accessToken, refreshToken, artist } = await login({
      identifier: req.body.identifier,
      password: req.body.password,
      ip: req.ip,
    });

    setAuthCookies(res, accessToken, refreshToken);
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

export const clearAuthCookies = (res) => {
  res.clearCookie("access_token", { ...cookieBase, path: "/" });
  res.clearCookie("refresh_token", { ...cookieBase, path: "/api/v1/auth" });
};

export const refreshArtist = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await refresh(
      req.cookies.refresh_token,
    );
    setAuthCookies(res, accessToken, refreshToken);
    return res.status(200).json({ success: true, message: "Token refreshed" });
  } catch (err) {
    if (err.status === 401) clearAuthCookies(res);
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};

export const logoutArtist = async (req, res) => {
  try {
    await logout(req.cookies.refresh_token);
  } catch (err) {
    console.log(err.message || "Logout error!!");
  }
  clearAuthCookies(res);
  return res.status(200).json({ success: true, message: "Logged out" });
};

export const logoutAllArtist = async (req, res) => {
  try {
    await logoutAll(req.artistId);
    clearAuthCookies(res);
    return res
      .status(200)
      .json({ success: true, message: "Logged out from all devices" });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
