import Joi from "joi";

const objectId = Joi.string().hex().length(24);

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Name is required",
    "string.min": "Name must be at least 2 characters",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),

  email: Joi.string().trim().lowercase().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Invalid email address",
    "any.required": "Email is required",
  }),

  phone: Joi.string()
    .trim()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Invalid Indian mobile number",
      "any.required": "Phone number is required",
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

  service_ids: Joi.array()
    .items(
      objectId.messages({
        "string.length" : "Invalid service",
        "string.empty": "Service ID cannot be empty",
        "string.pattern.base": "Invalid service ID",
        "string.hex": "Invalid services",
      }),
    )
    .min(1)
    .unique()
    .required()
    .messages({
      "array.base": "Service IDs must be an array",
      "array.min": "Select at least one service",
      "array.unique": "Duplicate services are not allowed",
      "any.required": "Services are required",
    }),

  city_id: objectId.required().messages({
    "string.length" : "Invalid city",
    "string.empty": "City ID is required",
    "string.pattern.base": "Invalid city ID",
    "any.required": "City is required",
    "string.hex": "Invalid city",
  }),

  area_id: objectId.required().messages({
    "string.length" : "Invalid area",
    "string.empty": "Area ID is required",
    "string.pattern.base": "Invalid area ID",
    "any.required": "Area is required",
    "string.hex": "Invalid area",
  }),
});

export const validate = (req, res, next) => {
  const { error, value } = registerSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map((d) => d.message)[0],
    });
  }
  req.body = value;
  next();
};
