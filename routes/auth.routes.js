import { Router } from "express";
import register from "../controllers/auth/registration.controller.js";
import { validate } from "../middlewares/validate.middlewares.js";
import { registerSchema } from "../validators/auth/registration.validator.js";
import {
  loginArtist,
  refreshArtist,
  logoutAllArtist,
  logoutArtist,
} from "../controllers/auth/login.controller.js";
import { loginSchema } from "../validators/auth/login.validator.js";
import { authenticate } from "../middlewares/auth.middlewares.js";
import { me } from "../controllers/artist.controller.js";
import {
  forgotPassword,
  resetpassword,
} from "../controllers/auth/forgotpassword.controller.js";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth/forgotpassword.validator.js";
import { changepassword } from "../controllers/auth/changepassword.controlller.js";
import { changePasswordSchema } from "../validators/auth/changepassword.validator.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), loginArtist);
router.post("/refresh", refreshArtist);
router.post("/logout", logoutArtist);
router.post("/logout-all", authenticate, logoutAllArtist);
router.get("/me", authenticate, me);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(resetPasswordSchema), resetpassword);
router.post(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  changepassword,
);
export default router;
