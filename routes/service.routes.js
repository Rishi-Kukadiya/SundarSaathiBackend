import { Router } from "express";
import { getServices } from "../controllers/service.controller.js";
import { limits } from "../middlewares/ratelimiting.middleware.js";
const router  = Router();


router.get("/" , limits.publicRead , getServices); 
export default router ; 