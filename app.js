import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./configs/moongodb.config.js";
import { redis } from "./configs/redis.config.js";
import authRouter from "./routes/auth.routes.js";
import locationRouter from "./routes/location.routes.js";
import serviceRouter from "./routes/service.routes.js";
import adminRouter from "./routes/admin.routes.js"

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1); 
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
app.use("/api/v1/admin" , adminRouter);

const startServer = async () => {
  try {
    await connectDB();
    await redis.connect();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
};

startServer();
