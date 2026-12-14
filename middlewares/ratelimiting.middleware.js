import { redis } from "../configs/redis.config.js";

const multiplier = Number(process.env.RATE_LIMIT_MULTIPLIER) || 1;

export const rateLimit =
  ({ name, limit, windowSeconds }) =>
  async (req, res, next) => {
    try {
      const key = `rl:${name}:${req.ip}`;
      const [[, count]] = await redis
        .multi()
        .incr(key)
        .expire(key, windowSeconds, "NX")
        .exec();

      if (count > limit * multiplier) {
        res.set("Retry-After", String(windowSeconds));
        return res
          .status(429)
          .json({ success: false, message: "Too many requests" });
      }
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error!",
      });
      // Redis down: fail open here (protected routes already fail closed through authenticate)
    }
    next();
  };

export const limits = {
  register: rateLimit({ name: "register", limit: 10, windowSeconds: 60 * 60 }),
  login: rateLimit({ name: "login", limit: 30, windowSeconds: 15 * 60 }),
  refresh: rateLimit({ name: "refresh", limit: 60, windowSeconds: 15 * 60 }),
  logout: rateLimit({ name: "logout", limit: 30, windowSeconds: 15 * 60 }),
  forgotPassword: rateLimit({
    name: "forgot",
    limit: 10,
    windowSeconds: 60 * 60,
  }),
  resetPassword: rateLimit({
    name: "reset",
    limit: 20,
    windowSeconds: 60 * 60,
  }),
  admin_session: rateLimit({
    name: "admin-session",
    limit: 60,
    windowSeconds: 15 * 60,
  }),
  otpLimit: rateLimit({
    name: "admin-email-otp",
    limit: 30,
    windowSeconds: 60 * 60,
  }),
  verifyLimit: rateLimit({
    name: "admin-email-verify",
    limit: 30,
    windowSeconds: 60 * 60,
  }),
  outcomeLimit: rateLimit({
    name: "admin-outcome",
    limit: 30,
    windowSeconds: 60 * 60,
  }),
  listLimit: rateLimit({
    name: "admin-list",
    limit: 120,
    windowSeconds: 15 * 60,
  }),
  writeLimit: rateLimit({
    name: "admin-mehndi-write",
    limit: 60,
    windowSeconds: 15 * 60,
  }),
  publicRead: rateLimit({ name: "public-read", limit: 120, windowSeconds: 60 }),
};
