import { Router } from "express";
import * as controller from "../../controllers/facial/facial.controller.js";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import { rateLimit } from "../../middlewares/ratelimiting.middleware.js";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middlewares.js";
import {
  createFacialServiceSchema,
  facialIdParamSchema,
  listFacialServicesQuerySchema,
  updateFacialServiceSchema,
  updateFacialStatusSchema,
} from "../../validators/facial/facial.validator.js";

const router = Router();

const writeLimit = rateLimit({
  name: "admin-facial-write",
  limit: 60,
  windowSeconds: 15 * 60,
});

const listLimit = rateLimit({
  name: "admin-facial-list",
  limit: 120,
  windowSeconds: 15 * 60,
});

router.post(
  "/",
  writeLimit,
  ...adminAuth,
  validate(createFacialServiceSchema),
  controller.createFacialService,
);

router.get(
  "/",
  listLimit,
  ...adminAuth,
  validateQuery(listFacialServicesQuerySchema),
  controller.listFacialServices,
);

router.patch(
  "/:facialId",
  writeLimit,
  ...adminAuth,
  validateParams(facialIdParamSchema),
  validate(updateFacialServiceSchema),
  controller.updateFacialService,
);

router.patch(
  "/:facialId/status",
  writeLimit,
  ...adminAuth,
  validateParams(facialIdParamSchema),
  validate(updateFacialStatusSchema),
  controller.updateFacialServiceStatus,
);

router.delete(
  "/:facialId",
  writeLimit,
  ...adminAuth,
  validateParams(facialIdParamSchema),
  controller.deleteFacialService,
);

export default router;
