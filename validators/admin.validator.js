import Joi from "joi";

const objectId = Joi.string().hex().length(24);
export const artistIdParamSchema = Joi.object({
  artistId: objectId.required().messages({
    "string.length": "Invalid artist",
    "string.empty": "Artist ID is required",
    "string.pattern.base": "Invalid Artist ID",
    "any.required": "Artist is required",
    "string.hex": "Invalid Artist",
  }),
});

export const verifyEmailOtpSchema = Joi.object({
  otp: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      "string.empty": "OTP is required",
      "string.pattern.base": "OTP must be exactly 6 digits",
      "any.required": "OTP is required",
      "string.base": "OTP must be a valid string",
    }),
});

export const listPendingQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1).messages({
    "number.base": "Page must be a valid number",
    "number.integer": "Page must be an integer",
    "number.min": "Page must be at least 1",
    "number.max": "Page cannot exceed 10000",
  }),

  search: Joi.string().trim().max(50).allow("").default("").messages({
    "string.base": "Search must be a valid string",
    "string.max": "Search cannot exceed 50 characters",
  }),
});

export const listManagedQuerySchema = Joi.object({
  status: Joi.string().valid("active", "suspended").default("active").messages({
    "string.base": "Status must be a valid string",
    "string.empty": "Status cannot be empty",
    "any.only": "Status must be either active or suspended",
  }),

  page: Joi.number().integer().min(1).max(10000).default(1).messages({
    "number.base": "Page must be a valid number",
    "number.integer": "Page must be an integer",
    "number.min": "Page must be at least 1",
    "number.max": "Page cannot exceed 10000",
  }),

  search: Joi.string().trim().max(50).allow("").default("").messages({
    "string.base": "Search must be a valid string",
    "string.max": "Search cannot exceed 50 characters",
  }),
});
