import * as adminAuthService from "../../services/admin/admin.service.js";

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const ACCESS_PATH = "/api/v1/admin";
const REFRESH_PATH = "/api/v1/admin/auth";

const setCookies = (res, accessToken, refreshToken) => {
  res.cookie("admin_access_token", accessToken, {
    ...base,
    path: ACCESS_PATH,
    maxAge: process.env.ACCESS_TTL * 1000,
  });
  res.cookie("admin_refresh_token", refreshToken, {
    ...base,
    path: REFRESH_PATH,
    maxAge: process.env.SESSION_TTL * 1000,
  });
};

const clearCookies = (res) => {
  res.clearCookie("admin_access_token", { ...base, path: ACCESS_PATH });
  res.clearCookie("admin_refresh_token", { ...base, path: REFRESH_PATH });
};

const handle = (res, err) =>
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal server error",
  });

export const login = async (req, res) => {
  try {
    const { accessToken, refreshToken, admin } = await adminAuthService.login({
      identifier: req.body.identifier,
      password: req.body.password,
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
    });
    setCookies(res, accessToken, refreshToken);
    return res
      .status(200)
      .json({ success: true, message: "Login successful", data: admin });
  } catch (err) {
    return handle(res, err);
  }
};

export const refresh = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await adminAuthService.refresh(
      req.cookies.admin_refresh_token,
    );
    setCookies(res, accessToken, refreshToken);
    return res.status(200).json({ success: true, message: "Token refreshed" });
  } catch (err) {
    if (err.status === 401) clearCookies(res);
    return handle(res, err);
  }
};

export const logout = async (req, res) => {
  try {
    await adminAuthService.logout(req.cookies.admin_refresh_token);
  } catch (err) {
    console.log("admin logout error : ", err.message);
  }
  clearCookies(res);
  return res.status(200).json({ success: true, message: "Logged out" });
};

export const logoutAll = async (req, res) => {
  try {
    await adminAuthService.logoutAll(req.adminId);
    clearCookies(res);
    return res
      .status(200)
      .json({ success: true, message: "Logged out from all devices" });
  } catch (err) {
    return handle(res, err);
  }
};

export const changePassword = async (req, res) => {
  try {
    await adminAuthService.changePassword({
      adminId: req.adminId, 
      currentPassword: req.body.current_password,
      newPassword: req.body.new_password,
    });

    clearCookies(res);

    return res.status(200).json({
      success: true,
      message: "Password changed. Please log in again",
    });
  } catch (err) {
    return handle(res, err);
  }
};
