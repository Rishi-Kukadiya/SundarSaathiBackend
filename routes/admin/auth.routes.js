import { Router } from "express";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import * as controller from "../../controllers/admin/adminauth.controller.js";
import { validate } from "../../middlewares/validate.middlewares.js";
import { loginSchema } from "../../validators/auth/login.validator.js";
import { limits } from "../../middlewares/ratelimiting.middleware.js";
import { me } from "../../controllers/admin/profile.controller.js";
import { changePasswordSchema } from "../../validators/auth/changepassword.validator.js";

const router = Router();

router.post("/login", limits.login, validate(loginSchema), controller.login);
router.post("/refresh", limits.refresh, controller.refresh);
router.post("/logout", limits.logout, controller.logout);

router.post("/logout-all", ...adminAuth, controller.logoutAll);
router.get("/me", ...adminAuth, me);
router.post(
  "/change-password",
  ...adminAuth,
  validate(changePasswordSchema),
  controller.changePassword,
);

export default router;
