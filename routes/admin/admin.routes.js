import { Router } from "express";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import { validateParams } from "../../middlewares/validate.middlewares.js";
import { artistIdParamSchema } from "../../validators/admin.validator.js";
import { suspendArtists } from "../../controllers/admin/admin.controller.js";

const router = Router();

router.patch(
  "/artists/:artistId/suspend",
  ...adminAuth,
  validateParams(artistIdParamSchema),
  suspendArtists,
);

export default router;
