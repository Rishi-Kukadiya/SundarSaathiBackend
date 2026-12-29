import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { corsMiddleware , originGuard } from "./configs/cors.config.js";
import connectDB from "./configs/moongodb.config.js";
import { redis } from "./configs/redis.config.js";
import authRouter from "./routes/auth.routes.js";
import locationRouter from "./routes/location.routes.js";
import serviceRouter from "./routes/service.routes.js";
import adminRouter from "./routes/admin/admin.routes.js";
import adminAuthRouter from "./routes/admin/auth.routes.js"
import mehndiAdminRouter from "./routes/admin/mehdi.routes.js"
import cityAdminRoutes from './routes/admin/location.routes.js';
import haircutAdminRoutes from './routes/admin/haircut.routes.js';
import facialAdminRoutes from './routes/admin/facial.routes.js';

import { validateOtpConfig } from "./configs/otp.config.js";



const app = express();
const PORT = process.env.PORT || 5000;
app.set("trust proxy", true);
app.use(corsMiddleware)
app.use(originGuard);
app.use(helmet())
app.disable('x-powered-by')

app.use(cookieParser());
app.use(express.json());
app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server reached Succesfully",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/location", locationRouter);
app.use("/api/v1/service", serviceRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/admin/auth" , adminAuthRouter); 
app.use('/api/v1/admin/mehndi', mehndiAdminRouter);
app.use('/api/v1/admin/cities', cityAdminRoutes);
app.use('/api/v1/admin/haircut', haircutAdminRoutes);
app.use('/api/v1/admin/facial', facialAdminRoutes);

const startServer = async () => {
  try {
    await connectDB();
    await redis.connect();
    validateOtpConfig();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
};

startServer();
