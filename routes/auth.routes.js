import { Router } from "express";
import register from "../controllers/registration.controller.js";
import { validate } from "../validators/registration.validator.js";
const router = Router();


router.post("/register", validate, register);

export default router;
       