import { Router } from "express";
import register from "../controllers/registration.controller.js";
import { validate } from "../middlewares/validate.middlewares.js";
import { registerSchema } from "../validators/registration.validator.js";
import { loginArtist } from "../controllers/login.controller.js";
import { loginSchema } from "../validators/login.validator.js";


const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login" , validate(loginSchema) , loginArtist);
export default router;
