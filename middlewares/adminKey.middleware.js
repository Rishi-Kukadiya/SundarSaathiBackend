import crypto from "crypto";

export const adminKey = (req, res, next) => {
  const provided = Buffer.from(String(req.headers["x-admin-key"] || ""));
  const expected = Buffer.from(String(process.env.ADMIN_API_KEY || ""));
  
  const ok =
    expected.length > 0 &&
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected);
  if (!ok)
    return res.status(401).json({ success: false, message: "Unauthorized" });
  next();
};
