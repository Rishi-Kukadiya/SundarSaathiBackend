// configs/cors.js
import cors from "cors";

// Only the frontend dev server by default; add more origins later through the env
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// 1. Browser-facing CORS rules
export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // no Origin header = curl, Postman, server-to-server, tests: not a browser, so allow
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false); // no CORS headers, so the browser blocks the response
  },
  credentials: true, // needed for the httpOnly cookies
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "X-Requested-With",
    "X-Session-Token",
  ],
  exposedHeaders: ["Retry-After"], // lets the frontend read the 429 retry time
  maxAge: 600, // browser may cache the preflight for 10 minutes
  optionsSuccessStatus: 204,
});

// 2. CSRF-style guard: reject state-changing requests that come from a foreign origin
export const originGuard = (req, res, next) => {
  if (SAFE_METHODS.includes(req.method)) return next();

  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  next();
};
