import { Router } from "express";
import { rateLimit } from "../../middlewares/ratelimiting.middleware.js";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middlewares.js";
import {
  createCitySchema,
  addAreasSchema,
  cityIdParamSchema,
  listCitiesQuerySchema,
  updateCityStatusSchema,
  updateAreaStatusSchema,
  areaIdParamSchema
} from "../../validators/location.validator.js";
import {
  createcity,
  addareas,
  listcities,
  updatecityStatus,
  updateareaStatus
} from "../../controllers/location.controller.js";

const router = Router();
const writeLimit = rateLimit({
  name: "admin-city-write",
  limit: 60,
  windowSeconds: 15 * 60,
});
const listLimit = rateLimit({
  name: "admin-city-list",
  limit: 120,
  windowSeconds: 15 * 60,
});

router.post(
  "/",
  writeLimit,
  ...adminAuth,
  validate(createCitySchema),
  createcity,
);

router.post(
  "/:cityId/areas",
  writeLimit,
  ...adminAuth,
  validateParams(cityIdParamSchema),
  validate(addAreasSchema),
  addareas,
);

router.get(
  "/",
  listLimit,
  ...adminAuth,
  validateQuery(listCitiesQuerySchema),
  listcities,
);

router.patch(
  "/:cityId/status",
  writeLimit,
  ...adminAuth,
  validateParams(cityIdParamSchema),
  validate(updateCityStatusSchema),
  updatecityStatus,
);

router.patch(
  "/areas/:areaId/status",
  writeLimit,
  ...adminAuth,
  validateParams(areaIdParamSchema),
  validate(updateAreaStatusSchema),
  updateareaStatus,
);

export default router;
