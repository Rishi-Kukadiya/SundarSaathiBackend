import { Router } from "express";
import { limits } from "../middlewares/ratelimiting.middleware.js";
import { validateLocation } from "../validators/location.validator.js";
import {
  getAreasByCity,
  getCities,
} from "../controllers/location.controller.js";

const router = Router();

router.get("/cities", limits.publicRead, getCities);

router.get(
  "/cities/:cityId/areas",
  limits.publicRead,
  validateLocation,
  getAreasByCity,
);



export default router;
