import Joi from "joi";

export const loginSchema = Joi.object({
  identifier: Joi.alternatives()
    .try(
      Joi.string().trim().lowercase().email(),
      Joi.string()
        .trim()
        .pattern(/^[6-9]\d{9}$/),
    )
    .required()
    .messages({
      "alternatives.match": "Invalid Identifier",
      "any.required": "Email or mobile number is required.",
      "string.empty": "Email or mobile number cannot be empty.",
    }),

  password: Joi.string()
    .min(8)
    .max(64)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#_])[A-Za-z\d@$!%*?&#_]+$/,
    )
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.min": "Password must be at least 8 characters",
      "string.max": "Password cannot exceed 64 characters",
      "string.pattern.base":
        "Password must include uppercase, lowercase, number, and special character",
      "any.required": "Password is required",
    }),
});


