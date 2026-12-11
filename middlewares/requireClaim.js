import crypto from "crypto";
import { redis } from "../configs/redis.config.js";
import { claimKey } from "../services/admin/verfiyartist.service.js";

export const requireClaim = async (req, res, next) => {
  try {
    const provided = Buffer.from(String(req.get("x-session-token") || ""));
    const stored = Buffer.from(
      (await redis.get(claimKey(req.params.artistId))) || "",
    );

    const ok =
      provided.length > 0 &&
      provided.length === stored.length &&
      crypto.timingSafeEqual(provided, stored);
    if (!ok) {
      return res.status(409).json({
        success: false,
        message: "No active session for this artist. Press Start call again",
      });
    }
    next();
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
