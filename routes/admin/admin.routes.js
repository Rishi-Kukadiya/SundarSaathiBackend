import { Router } from "express";
import { adminAuth } from "../../middlewares/admin.middleware.js";
import {
  validateParams,
  validate,
  validateQuery,
} from "../../middlewares/validate.middlewares.js"; 
import {
  artistIdParamSchema,
  listPendingQuerySchema,
  verifyEmailOtpSchema,
  listManagedQuerySchema,
} from "../../validators/admin.validator.js";
import { suspendArtists } from "../../controllers/admin/admin.controller.js";
import { limits } from "../../middlewares/ratelimiting.middleware.js";
import * as sessionController from "../../controllers/admin/verifyartist.controller.js";
import { requireClaim } from "../../middlewares/requireClaim.js";
import {
  listPending,
  listManaged,
  reactivate,
} from "../../controllers/artist.controller.js";

const router = Router();

router.get(
  "/artists/managed",
  limits.listLimit,
  ...adminAuth,
  validateQuery(listManagedQuerySchema),
  listManaged,
);


router.patch(
  "/artists/:artistId/reactivate",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  reactivate,
);

router.get(
  "/artists",
  limits.listLimit,
  ...adminAuth,
  validateQuery(listPendingQuerySchema),
  listPending,
);

router.patch(
  "/artists/:artistId/suspendActive",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  suspendArtists,
);

router.patch(
  "/artists/:artistId/suspend",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  suspendArtists,
);

router.post(
  "/artists/:artistId/session/start",
  limits.admin_session,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  sessionController.start,
);
router.post(
  "/artists/:artistId/session/end",
  limits.admin_session,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  sessionController.end,
);

router.post(
  "/artists/:artistId/email-otp",
  limits.otpLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  sessionController.sendEmailOtp,
);

router.post(
  "/artists/:artistId/email-verify",
  limits.verifyLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  validate(verifyEmailOtpSchema),
  sessionController.verifyEmailOtp,
);

router.patch(
  "/artists/:artistId/phone-verified",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  sessionController.markPhoneVerified,
);

router.patch(
  "/artists/:artistId/approve",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  sessionController.approve,
);

router.post(
  "/artists/:artistId/no-answer",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  sessionController.noAnswer,
);

router.delete(
  "/artists/:artistId/delete",
  limits.outcomeLimit,
  ...adminAuth,
  validateParams(artistIdParamSchema),
  requireClaim,
  sessionController.remove,
);

export default router;
