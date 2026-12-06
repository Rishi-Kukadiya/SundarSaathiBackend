import { Router } from "express";
import register from "../controllers/registration.controller.js";
import { validate } from "../middlewares/validate.middlewares.js";
import { registerSchema } from "../validators/registration.validator.js";
import {
  loginArtist,
  refreshArtist,
  logoutAllArtist,
  logoutArtist,
} from "../controllers/login.controller.js";
import { loginSchema } from "../validators/login.validator.js";
import { authenticate } from "../middlewares/auth.middlewares.js";
import { me } from "../controllers/artist.controller.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), loginArtist);
router.post("/refresh", refreshArtist);
router.post("/logout", logoutArtist);
router.post("/logout-all", authenticate, logoutAllArtist);
router.get("/me", authenticate, me);
export default router;
