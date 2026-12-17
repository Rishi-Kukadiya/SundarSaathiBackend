import { Router } from "express";
import * as controller from "../../controllers/haircut/haircut.admin.controller.js";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import { rateLimit } from "../../middlewares/ratelimiting.middleware.js";
import {
  validate,
  validateQuery,
  validateParams,
} from "../../middlewares/validate.middlewares.js";
import {
  createHaircutStyleSchema,
  listHaircutStylesQuerySchema,
  styleIdParamSchema,
  updateHaircutStyleSchema,
  updateHaircutStatusSchema,
  createHaircutAddonSchema,
  addonIdParamSchema,
  updateHaircutAddonSchema,
} from "../../validators/haricut/haircutsyle.validation.js";

const router = Router();

const writeLimit = rateLimit({
  name: "admin-haircut-write",
  limit: 60,
  windowSeconds: 15 * 60,
});

const listLimit = rateLimit({
  name: "admin-haircut-list",
  limit: 120,
  windowSeconds: 15 * 60,
});

router.get(
  "/styles",
  listLimit,
  ...adminAuth,
  validateQuery(listHaircutStylesQuerySchema),
  controller.listStyles,
);

router.post(
  "/styles",
  writeLimit,
  ...adminAuth,
  validate(createHaircutStyleSchema),
  controller.createStyle,
);

router.patch(
  "/styles/:styleId",
  writeLimit,
  ...adminAuth,
  validateParams(styleIdParamSchema),
  validate(updateHaircutStyleSchema),
  controller.updateStyle,
);

router.patch(
  "/styles/:styleId/status",
  writeLimit,
  ...adminAuth,
  validateParams(styleIdParamSchema),
  validate(updateHaircutStatusSchema),
  controller.updateStyleStatus,
);

router.delete(
  "/styles/:styleId",
  writeLimit,
  ...adminAuth,
  validateParams(styleIdParamSchema),
  controller.deleteStyle,
);

router.post(
  "/addons",
  writeLimit,
  ...adminAuth,
  validate(createHaircutAddonSchema),
  controller.createAddon,
);

router.get(
  "/addons",
  listLimit,
  ...adminAuth,
  validateQuery(listHaircutStylesQuerySchema),
  controller.listAddons,
);

router.patch(
  "/addons/:addonId",
  writeLimit,
  ...adminAuth,
  validateParams(addonIdParamSchema),
  validate(updateHaircutAddonSchema),
  controller.updateAddon,
);

export default router;
