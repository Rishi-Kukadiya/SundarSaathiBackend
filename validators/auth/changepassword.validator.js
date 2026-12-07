import Joi from "joi";

export const changePasswordSchema = Joi.object({
  current_password: Joi.string()
    .min(8)
    .max(64)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#_])[A-Za-z\d@$!%*?&#_]+$/,
    )
    .required()
    .messages({
      "string.empty": "Current Password is required",
      "string.min": "Current Password must be at least 8 characters",
      "string.max": "Current Password cannot exceed 64 characters",
      "string.pattern.base":
        "Current Password must include uppercase, lowercase, number, and special character",
      "any.required": "Current Password is required",
    }),
  new_password: Joi.string()
    .min(8)
    .max(64)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#_])[A-Za-z\d@$!%*?&#_]+$/,
    )
    .required()
    .messages({
      "string.empty": "New Password is required",
      "string.min": "New Password must be at least 8 characters",
      "string.max": "New Password cannot exceed 64 characters",
      "string.pattern.base":
        "New Password must include uppercase, lowercase, number, and special character",
      "any.required": "New Password is required",
    }),
});
