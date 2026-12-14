import { Router } from "express";
import * as controller from "../../controllers/mehndi/listing.controller.js";
import {
  listDesigns,
  listAttributes,
} from "../../controllers/mehndi/filterdesign.controller.js";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import { limits } from "../../middlewares/ratelimiting.middleware.js";
import {
  validate,
  validateQuery,
  validateParams,
} from "../../middlewares/validate.middlewares.js";
import {
  createMehndiDesignSchema,
  designIdParamSchema,
  updateMehndiDesignSchema,
  updateMehndiStatusSchema,
} from "../../validators/mehndi/listing.validator.js";
import {
  listMehndiDesignsQuerySchema,
  listMehndiAttributesQuerySchema,
} from "../../validators/mehndi/filterdesign.validator.js";
import { rateLimit } from "../../middlewares/ratelimiting.middleware.js";

const router = Router();
const listLimit = rateLimit({
  name: "admin-mehndi-list",
  limit: 120,
  windowSeconds: 15 * 60,
});

router.post(
  "/designs",
  limits.writeLimit,
  ...adminAuth,
  validate(createMehndiDesignSchema),
  controller.createDesign,
);

router.get(
  "/designs",
  listLimit,
  ...adminAuth,
  validateQuery(listMehndiDesignsQuerySchema),
  listDesigns,
);

router.get(
  "/attributes",
  listLimit,
  ...adminAuth,
  validateQuery(listMehndiAttributesQuerySchema),
  listAttributes,
);

router.patch(
  "/designs/:designId",
  limits.writeLimit,
  ...adminAuth,
  validateParams(designIdParamSchema),
  validate(updateMehndiDesignSchema),
  controller.updateDesign,
);

//update only when the the design is not into the order pending status
router.patch(
  "/designs/:designId/status",
  limits.writeLimit,
  ...adminAuth,
  validateParams(designIdParamSchema),
  validate(updateMehndiStatusSchema),
  controller.updateDesignStatus,
);

//delete only when the the design is not into the order pending status
router.delete(
  "/designs/:designId",
  limits.writeLimit,
  ...adminAuth,
  validateParams(designIdParamSchema),
  controller.deleteDesign,
);

export default router;
