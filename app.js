import express from "express";
import dotenv from "dotenv";
import connectDB from "./configs/moongodb.config.js";
import authRouter from "./routes/auth.routes.js";
import locationRouter from "./routes/location.routes.js";
import serviceRouter from "./routes/service.routes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server reached Succesfully",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/location", locationRouter);
app.use("/api/v1/service" , serviceRouter); 

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
