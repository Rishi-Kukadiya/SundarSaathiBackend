import Joi from "joi";

const slugQuery = Joi.string()
  .trim()
  .lowercase()
  .max(60)
  .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .messages({
    "string.base": "Filter must be a valid string",
    "string.empty": "Filter cannot be empty",
    "string.max": "Filter cannot exceed 60 characters",
    "string.pattern.base":
      "Filter must contain only lowercase letters, numbers, and single hyphens between words",
  });

export const listMehndiDesignsQuerySchema = Joi.object({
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

  style: slugQuery,
  coverage: slugQuery,
  application_area: Joi.string()
    .valid("single-hand", "both-hand", "single-leg", "double leg")
    .messages({
      "any.only":
        "Application area must be single-hand, both-hand, single-leg, or double leg",
    }),
  occasion: slugQuery,
  motif: slugQuery,

  complexity: Joi.string().valid("basic", "medium", "intricate").messages({
    "string.base": "Complexity must be a valid string",
    "string.empty": "Complexity cannot be empty",
    "any.only": "Complexity must be basic, medium, or intricate",
  }),

  sort: Joi.string()
    .valid("newest", "oldest", "popular")
    .default("newest")
    .messages({
      "string.base": "Sort must be a valid string",
      "string.empty": "Sort cannot be empty",
      "any.only": "Sort must be newest, oldest, or popular",
    }),
});

export const listMehndiAttributesQuerySchema = Joi.object({
  type: Joi.string().valid("style", "occasion", "motif", "coverage").messages({
    "string.base": "Type must be a valid string.",
    "any.only":
      "Invalid type. Allowed values are style, occasion, motif, and coverage.",
  }),

  status: Joi.string()
    .valid("all", "active", "hidden")
    .default("all")
    .messages({
      "string.base": "Status must be a valid string.",
      "any.only": "Invalid status. Allowed values are all, active, and hidden.",
    }),
});
