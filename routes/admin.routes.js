import { Router } from "express";
import { adminKey } from "../middlewares/adminKey.middleware.js";
import { suspendArtists } from "../controllers/admin.controller.js";
import { artistIdParamSchema } from "../validators/admin.validator.js";
import { validateParams } from "../middlewares/validate.middlewares.js";

const router = Router();
router.patch(
  "/artists/:artistId/suspend",
  adminKey,
  validateParams(artistIdParamSchema),
  suspendArtists,
);

export default router;
