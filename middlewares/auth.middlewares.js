import jwt from "jsonwebtoken";
import { redis } from "../configs/redis.config.js";

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies.access_token;
    if (!token)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const payload = jwt.verify(token, process.env.ACCESS_SECRET);

    const storedVer = await redis.hget(`session:${payload.sid}`, "ver");
    if (!storedVer || Number(storedVer) !== payload.ver) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    req.artistId = payload.sub;
    req.sid = payload.sid;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
};
