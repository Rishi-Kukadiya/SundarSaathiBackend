import Joi from "joi";

const label = Joi.string().trim().min(2).max(40).messages({
  "string.base": "Label must be a valid string",
  "string.empty": "Label cannot be empty",
  "string.min": "Label must be at least 2 characters",
  "string.max": "Label cannot exceed 40 characters",
});

export const createMehndiDesignSchema = Joi.object({
  title: Joi.string().trim().min(2).max(120).required().messages({
    "string.base": "Title must be a valid string",
    "string.empty": "Title is required",
    "string.min": "Title must be at least 2 characters",
    "string.max": "Title cannot exceed 120 characters",
    "any.required": "Title is required",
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

  style: label.required().messages({
    "any.required": "Style is required",
  }),

  occasion: Joi.array().items(label).max(6).unique().default([]).messages({
    "array.base": "Occasion must be a valid array",
    "array.max": "A maximum of 6 occasions is allowed",
    "array.unique": "Duplicate occasion are not allowed",
  }),

  motifs: Joi.array().items(label).max(15).unique().default([]).messages({
    "array.base": "Motifs must be a valid array",
    "array.max": "A maximum of 15 motifs is allowed",
    "array.unique": "Duplicate motifs are not allowed",
  }),

  coverage: label.required().messages({
    "any.required": "Coverage is required",
  }),

  application_area: Joi.string()
    .valid("single-hand", "both-hand", "single-leg", "double leg")
    .required()
    .messages({
      "any.only": "Application area must be single-hand, both-hand, single-leg, or double leg",
      "any.required": "Application area is required",
    }),

  complexity: Joi.string()
    .valid("basic", "medium", "intricate")
    .required()
    .messages({
      "string.base": "Complexity must be a valid string",
      "string.empty": "Complexity is required",
      "any.only": "Complexity must be basic, medium, or intricate",
      "any.required": "Complexity is required",
    }),

  estimated_time_mins: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .required()
    .messages({
      "number.base": "Estimated time must be a valid number",
      "number.integer": "Estimated time must be an integer",
      "number.min": "Estimated time must be at least 1 minute",
      "number.max": "Estimated time cannot exceed 1440 minutes",
      "any.required": "Estimated time is required",
    }),

  artist_payout_paise: Joi.number().integer().min(1).required().messages({
    "number.base": "Artist payout must be a valid number",
    "number.integer": "Artist payout must be an integer in paise",
    "number.min": "Artist payout must be at least 1 paisa",
    "any.required": "Artist payout is required",
  }),
});

export const designIdParamSchema = Joi.object({
  designId: Joi.string().hex().length(24).required().messages({
    "string.base": "Design ID must be a valid string",
    "string.empty": "Design ID is required",
    "string.hex": "Design ID must contain only hexadecimal characters",
    "string.length": "Design ID must be exactly 24 characters",
    "any.required": "Design ID is required",
  }),
});

export const updateMehndiDesignSchema = Joi.object({
  title: Joi.string().trim().min(2).max(120).messages({
    "string.base": "Title must be a valid string",
    "string.empty": "Title cannot be empty",
    "string.min": "Title must be at least 2 characters",
    "string.max": "Title cannot exceed 120 characters",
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

  style: label.messages({
    "string.base": "Style must be a valid string",
    "string.empty": "Style cannot be empty",
    "string.min": "Style must be at least 2 characters",
    "string.max": "Style cannot exceed 40 characters",
  }),

  occasion: Joi.array()
    .items(
      label.messages({
        "string.base": "Each occasion must be a valid string",
        "string.empty": "Occasion cannot be empty",
        "string.min": "Each occasion must be at least 2 characters",
        "string.max": "Each occasion cannot exceed 40 characters",
      }),
    )
    .max(6)
    .unique()
    .messages({
      "array.base": "Occasion must be a valid array",
      "array.max": "A maximum of 6 occasions is allowed",
      "array.unique": "Duplicate occasion is not allowed",
    }),

  motifs: Joi.array()
    .items(
      label.messages({
        "string.base": "Each motif must be a valid string",
        "string.empty": "Motif cannot be empty",
        "string.min": "Each motif must be at least 2 characters",
        "string.max": "Each motif cannot exceed 40 characters",
      }),
    )
    .max(15)
    .unique()
    .messages({
      "array.base": "Motifs must be a valid array",
      "array.max": "A maximum of 15 motifs is allowed",
      "array.unique": "Duplicate motifs is not allowed",
    }),

  coverage: label.messages({
    "string.base": "Coverage must be a valid string",
    "string.empty": "Coverage cannot be empty",
    "string.min": "Coverage must be at least 2 characters",
    "string.max": "Coverage cannot exceed 40 characters",
  }),

  application_area: Joi.string()
    .valid("single-hand", "both-hand", "single-leg", "double leg")
    .messages({
      "any.only": "Application area must be single-hand, both-hand, single-leg, or double leg",
    }),

  complexity: Joi.string().valid("basic", "medium", "intricate").messages({
    "string.base": "Complexity must be a valid string",
    "string.empty": "Complexity cannot be empty",
    "any.only": "Complexity must be basic, medium, or intricate",
  }),

  estimated_time_mins: Joi.number().integer().min(1).max(1440).messages({
    "number.base": "Estimated time must be a valid number",
    "number.integer": "Estimated time must be an integer",
    "number.min": "Estimated time must be at least 1 minute",
    "number.max": "Estimated time cannot exceed 1440 minutes",
  }),

  artist_payout_paise: Joi.number().integer().min(1).messages({
    "number.base": "Artist payout must be a valid number",
    "number.integer": "Artist payout must be an integer in paise",
    "number.min": "Artist payout must be at least 1 paisa",
  }),
})
  .min(1)
  .messages({
    "object.base": "Request body must be a valid object",
    "object.min": "At least one field must be provided to update the design",
  });

export const updateMehndiStatusSchema = Joi.object({
  is_active: Joi.boolean().strict().required().messages({
    "boolean.base": "Active status must be a boolean (true or false)",
    "any.required": "Active status is required",
  }),
}).messages({
  "object.base": "Request body must be a valid object",
});


