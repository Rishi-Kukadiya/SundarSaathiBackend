import { Router } from "express";
const router = Router();

import { getAreasByCity, getCities } from "../controllers/location.controller.js";
import { validateLocation } from "../validators/location.validator.js";

router.get("/cities", getCities);
router.get("/cities/:cityId/areas", validateLocation, getAreasByCity);

export default router ; 
