import Joi from "joi";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const facialIdParamSchema = Joi.object({
  facialId: Joi.string().hex().length(24).required().messages({
    "string.base": "Facial service ID must be a valid string",
    "string.empty": "Facial service ID is required",
    "string.hex": "Facial service ID must contain only hexadecimal characters",
    "string.length": "Facial service ID must be exactly 24 characters",
    "any.required": "Facial service ID is required",
  }),
});

export const createFacialServiceSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Facial service name must be a valid string",
    "string.empty": "Facial service name is required",
    "string.min": "Facial service name must be at least 2 characters",
    "string.max": "Facial service name cannot exceed 100 characters",
    "any.required": "Facial service name is required",
  }),

  slug: Joi.string()
    .trim()
    .lowercase()
    .min(1)
    .max(120)
    .pattern(SLUG_PATTERN)
    .messages({
      "string.base": "Slug must be a valid string",
      "string.empty": "Slug cannot be empty",
      "string.max": "Slug cannot exceed 120 characters",
      "string.pattern.base":
        "Slug must contain only lowercase letters, numbers, and single hyphens between words",
    }),

  description: Joi.string().trim().max(1000).allow("").default("").messages({
    "string.base": "Description must be a valid string",
    "string.max": "Description cannot exceed 1000 characters",
  }),

  images: Joi.array()
    .items(
      Joi.string()
        .trim()
        .max(2000)
        .uri({ scheme: ["https"] })
        .messages({
          "string.base": "Each image URL must be a valid string",
          "string.empty": "Image URL cannot be empty",
          "string.max": "Image URL cannot exceed 2000 characters",
          "string.uri": "Each image must be a valid HTTPS URL",
        }),
    )
    .min(1)
    .max(5)
    .unique()
    .required()
    .messages({
      "array.base": "Images must be a valid array",
      "array.empty": "At least one image is required",
      "array.min": "At least one image is required",
      "array.max": "A maximum of 5 images is allowed",
      "array.unique": "Duplicate image URLs are not allowed",
      "any.required": "Images are required",
    }),

  duration_mins: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .required()
    .messages({
      "number.base": "Duration must be a valid number",
      "number.integer": "Duration must be a whole number of minutes",
      "number.min": "Duration must be at least 1 minute",
      "number.max": "Duration cannot exceed 1440 minutes",
      "any.required": "Duration is required",
    }),

  base_price: Joi.number().integer().min(1).required().messages({
    "number.base": "Base price must be a valid number in paise",
    "number.integer": "Base price must be a whole number in paise",
    "number.min": "Base price must be at least 1 paisa",
    "any.required": "Base price is required",
  }),
}).messages({
  "object.base": "Request body must be a valid object",
});

export const listFacialServicesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1).messages({
    "number.base": "Page must be a valid number",
    "number.integer": "Page must be an integer",
    "number.min": "Page must be at least 1",
    "number.max": "Page cannot exceed 10000",
  }),

  search: Joi.string().trim().max(60).allow("").default("").messages({
    "string.base": "Search must be a valid string",
    "string.max": "Search cannot exceed 60 characters",
  }),

  status: Joi.string()
    .valid("all", "active", "hidden")
    .default("all")
    .messages({
      "string.base": "Status must be a valid string",
      "string.empty": "Status cannot be empty",
      "any.only": "Status must be all, active, or hidden",
    }),

  sort: Joi.string()
    .valid("newest", "oldest")
    .default("newest")
    .messages({
      "string.base": "Sort must be a valid string",
      "string.empty": "Sort cannot be empty",
      "any.only": "Sort must be newest or oldest",
    }),
});

export const updateFacialServiceSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).messages({
    "string.base": "Facial service name must be a valid string",
    "string.empty": "Facial service name cannot be empty",
    "string.min": "Facial service name must be at least 2 characters",
    "string.max": "Facial service name cannot exceed 100 characters",
  }),

  slug: Joi.string()
    .trim()
    .lowercase()
    .min(1)
    .max(120)
    .pattern(SLUG_PATTERN)
    .messages({
      "string.base": "Slug must be a valid string",
      "string.empty": "Slug cannot be empty",
      "string.max": "Slug cannot exceed 120 characters",
      "string.pattern.base":
        "Slug must contain only lowercase letters, numbers, and single hyphens between words",
    }),

  description: Joi.string().trim().max(1000).allow("").messages({
    "string.base": "Description must be a valid string",
    "string.max": "Description cannot exceed 1000 characters",
  }),

  images: Joi.array()
    .items(
      Joi.string()
        .trim()
        .max(2000)
        .uri({ scheme: ["https"] })
        .messages({
          "string.base": "Each image URL must be a valid string",
          "string.empty": "Image URL cannot be empty",
          "string.max": "Image URL cannot exceed 2000 characters",
          "string.uri": "Each image must be a valid HTTPS URL",
        }),
    )
    .min(1)
    .max(5)
    .unique()
    .messages({
      "array.base": "Images must be a valid array",
      "array.empty": "Images cannot be empty",
      "array.min": "At least one image is required",
      "array.max": "A maximum of 5 images is allowed",
      "array.unique": "Duplicate image URLs are not allowed",
    }),

  duration_mins: Joi.number().integer().min(1).max(1440).messages({
    "number.base": "Duration must be a valid number",
    "number.integer": "Duration must be a whole number of minutes",
    "number.min": "Duration must be at least 1 minute",
    "number.max": "Duration cannot exceed 1440 minutes",
  }),

  base_price: Joi.number().integer().min(1).messages({
    "number.base": "Base price must be a valid number in paise",
    "number.integer": "Base price must be a whole number in paise",
    "number.min": "Base price must be at least 1 paisa",
  }),
})
  .min(1)
  .messages({
    "object.base": "Request body must be a valid object",
    "object.min":
      "At least one valid field must be provided to update the facial service",
  });

export const updateFacialStatusSchema = Joi.object({
  is_active: Joi.boolean().strict().required().messages({
    "boolean.base": "Active status must be a boolean (true or false)",
    "any.required": "Active status is required",
  }),
}).messages({
  "object.base": "Request body must be a valid object",
});
