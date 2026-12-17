import Joi from "joi";

export const createHaircutStyleSchema = Joi.object({
  title: Joi.string().trim().min(2).max(120).required().messages({
    "string.base": "Haircut style title must be a string.",
    "string.empty": "Haircut style title cannot be empty.",
    "string.min": "Haircut style title must contain at least 2 characters.",
    "string.max": "Haircut style title cannot exceed 120 characters.",
    "any.required": "Haircut style title is required.",
  }),

  description: Joi.string().trim().max(1000).allow("").default("").messages({
    "string.base": "Description must be a string.",
    "string.max": "Description cannot exceed 1000 characters.",
  }),

  image: Joi.string()
    .trim()
    .max(2000)
    .uri({ scheme: ["https"] })
    .required()
    .messages({
      "string.base": "Image URL must be a string.",
      "string.empty": "Image URL cannot be empty.",
      "string.max": "Image URL cannot exceed 2000 characters.",
      "string.uri": "Image must be a valid URL.",
      "any.required": "Image URL is required.",
    }),

  estimated_time_mins: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .required()
    .messages({
      "number.base": "Estimated time must be a valid number.",
      "number.integer": "Estimated time must be a whole number.",
      "number.min": "Estimated time must be at least 1 minute.",
      "number.max": "Estimated time cannot exceed 1440 minutes (24 hours).",
      "any.required": "Estimated time is required.",
    }),

  artist_payout_paise: Joi.number().integer().min(1).required().messages({
    "number.base": "Artist payout must be a valid number in paise.",
    "number.integer": "Artist payout must be a whole number in paise.",
    "number.min": "Artist payout must be at least 1 paise.",
    "any.required": "Artist payout is required.",
  }),
}).messages({
  "object.base": "Request body must be a valid object.",
  "object.unknown": "Unknown field '{{#label}}' is not allowed.",
});

export const listHaircutStylesQuerySchema = Joi.object({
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
});

export const styleIdParamSchema = Joi.object({
  styleId: Joi.string().hex().length(24).required().messages({
    "string.base": "Style ID must be a string.",
    "string.empty": "Style ID cannot be empty.",
    "string.hex": "Style ID must contain only hexadecimal characters.",
    "string.length": "Style ID must be exactly 24 characters long.",
    "any.required": "Style ID is required.",
  }),
}).messages({
  "object.base": "Request parameters must be a valid object.",
  "object.unknown": "Unknown parameter '{{#label}}' is not allowed.",
});

export const updateHaircutStyleSchema = Joi.object({
  title: Joi.string().trim().min(2).max(120).messages({
    "string.base": "Haircut style title must be a string.",
    "string.empty": "Haircut style title cannot be empty.",
    "string.min": "Haircut style title must contain at least 2 characters.",
    "string.max": "Haircut style title cannot exceed 120 characters.",
  }),

  description: Joi.string().trim().max(1000).allow("").messages({
    "string.base": "Description must be a string.",
    "string.max": "Description cannot exceed 1000 characters.",
  }),

  image: Joi.string()
    .trim()
    .max(2000)
    .uri({ scheme: ["https"] })
    .messages({
      "string.base": "Image URL must be a string.",
      "string.empty": "Image URL cannot be empty.",
      "string.max": "Image URL cannot exceed 2000 characters.",
      "string.uri":
        "Image must be a valid HTTPS URL (e.g., https://example.com/image.jpg).",
    }),

  estimated_time_mins: Joi.number().integer().min(1).max(1440).messages({
    "number.base": "Estimated time must be a valid number.",
    "number.integer": "Estimated time must be a whole number.",
    "number.min": "Estimated time must be at least 1 minute.",
    "number.max": "Estimated time cannot exceed 1440 minutes (24 hours).",
  }),

  artist_payout_paise: Joi.number().integer().min(1).messages({
    "number.base": "Artist payout must be a valid number in paise.",
    "number.integer": "Artist payout must be a whole number in paise.",
    "number.min": "Artist payout must be at least 1 paise.",
  }),
})
  .min(1)
  .messages({
    "object.base": "Request body must be a valid object.",
    "object.min":
      "At least one field must be provided to update the haircut style.",
    "object.unknown": "Unknown field '{{#label}}' is not allowed.",
  });

export const updateHaircutStatusSchema = Joi.object({
  is_active: Joi.boolean().strict().required().messages({
    "boolean.base": "Active status must be a boolean (true or false)",
    "any.required": "Active status is required",
  }),
});

export const createHaircutAddonSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.base": "Add-on name must be a string.",
    "string.empty": "Add-on name cannot be empty.",
    "string.min": "Add-on name must contain at least 2 characters.",
    "string.max": "Add-on name cannot exceed 60 characters.",
    "any.required": "Add-on name is required.",
  }),

  artist_payout_paise: Joi.number().integer().min(1).required().messages({
    "number.base": "Artist payout must be a valid number in paise.",
    "number.empty": "Artist payout cannot be empty.",
    "number.integer": "Artist payout must be a whole number in paise.",
    "number.min": "Artist payout must be at least 1 paise.",
    "any.required": "Artist payout is required.",
  }),

  estimated_time_mins: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .required()
    .messages({
      "number.base": "Estimated time must be a valid number.",
      "number.empty": "Estimated time cannot be empty.",
      "number.integer": "Estimated time must be a whole number.",
      "number.min": "Estimated time must be at least 1 minute.",
      "number.max": "Estimated time cannot exceed 1440 minutes (24 hours).",
      "any.required": "Estimated time is required.",
    }),
}).messages({
  "object.base": "Request body must be a valid object.",
  "object.unknown": "Unknown field '{{#label}}' is not allowed.",
});

export const addonIdParamSchema = Joi.object({
  addonId: Joi.string().hex().length(24).required().messages({
    "string.base": "Addon ID must be a string.",
    "string.empty": "Addon ID cannot be empty.",
    "string.hex": "Addon ID must contain only hexadecimal characters.",
    "string.length": "Addon ID must be exactly 24 characters long.",
    "any.required": "Addon ID is required.",
  }),
});

export const updateHaircutAddonSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).messages({
    "string.base": "Add-on name must be a string.",
    "string.empty": "Add-on name cannot be empty.",
    "string.min": "Add-on name must contain at least 2 characters.",
    "string.max": "Add-on name cannot exceed 60 characters."
  }),

  artist_payout_paise: Joi.number().integer().min(1).messages({
    "number.base": "Artist payout must be a valid number in paise.",
    "number.empty": "Artist payout cannot be empty.",
    "number.integer": "Artist payout must be a whole number in paise.",
    "number.min": "Artist payout must be at least 1 paise.",
  }),

  estimated_time_mins: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .messages({
      "number.base": "Estimated time must be a valid number.",
      "number.empty": "Estimated time cannot be empty.",
      "number.integer": "Estimated time must be a whole number.",
      "number.min": "Estimated time must be at least 1 minute.",
      "number.max": "Estimated time cannot exceed 1440 minutes (24 hours).",
    }),
  is_active: Joi.boolean().strict().messages({
    "boolean.base": "Active status must be a boolean (true or false)"
  }),
})
  .min(1)
  .messages({
    "object.base": "Request body must be a valid object.",
    "object.min":
      "At least one field must be provided to update the haircut addons.",
    "object.unknown": "Unknown field '{{#label}}' is not allowed.",
  });
