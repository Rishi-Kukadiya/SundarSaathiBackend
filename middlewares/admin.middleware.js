import { authenticate } from "./auth.middlewares.js";
import admin from "../models/admin.model.js";

const adminCookieAdapter = (req, res, next) => {
  req.cookies = {
    ...req.cookies,
    access_token: req.cookies?.admin_access_token,
    refresh_token: req.cookies?.admin_refresh_token,
  };
  next();
};

const requireAdmin = async (req, res, next) => {
  try {
    const Admin = await admin.findById(req.artistId).select("status");
    if (!Admin || Admin.status !== "active") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    req.adminId = Admin._id;
    next();
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const adminAuth = [adminCookieAdapter, authenticate, requireAdmin];
    