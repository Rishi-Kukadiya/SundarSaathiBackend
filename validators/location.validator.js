import Joi from "joi";

export const cityIdParamSchema = Joi.object({
  cityId: Joi.string().hex().length(24).required().messages({
    "string.empty": "City ID is required",
    "string.hex": "Invalid City ID",
    "string.length": "Invalid City ID",
    "any.required": "City ID is required",
  }),
});

export const validateLocation = (req, res, next) => {
  const { error } = cityIdParamSchema.validate(req.params);
  if (error) {
    return res
      .status(400)
      .json({ success: false, errors: error.details.map((d) => d.message)[0] });
  }
  next();
};

export const createCitySchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.base": "City name must be a string.",
    "string.empty": "City name cannot be empty.",
    "string.min": "City name must contain at least 2 characters.",
    "string.max": "City name cannot exceed 60 characters.",
    "any.required": "City name is required.",
  }),

  state: Joi.string().trim().min(2).max(60).required().messages({
    "string.base": "State name must be a string.",
    "string.empty": "State name cannot be empty.",
    "string.min": "State name must contain at least 2 characters.",
    "string.max": "State name cannot exceed 60 characters.",
    "any.required": "State name is required.",
  }),
}).messages({
  "object.base": "Request body must be a valid object.",
  "object.unknown": "Unknown field '{{#label}}' is not allowed.",
});

export const addAreasSchema = Joi.object({
  areas: Joi.array()
    .items(
      Joi.object({
        name: Joi.any().required().messages({
          "any.required": "Area name is required.",
        }),

        pincodes: Joi.any().required().messages({
          "any.required": "Pincodes are required.",
        }),
      })
        .required()
        .messages({
          "object.base": "Each area must be a valid object.",
          "object.unknown": "Unknown field '{{#label}}' is not allowed.",
        }),
    )
    .min(1)
    .max(100)
    .required()
    .messages({
      "array.base": "Areas must be provided as an array.",
      "array.min": "At least one area is required.",
      "array.max": "You can add a maximum of 100 areas at a time.",
      "array.includes": "Each item in areas must be a valid area object.",
      "any.required": "Areas are required.",
    }),
}).messages({
  "object.base": "Request body must be a valid object.",
  "object.unknown": "Unknown field '{{#label}}' is not allowed.",
});

export const areaItemSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required().messages({
    "string.base": "Area name must be a string.",
    "string.empty": "Area name cannot be empty.",
    "string.min": "Area name must contain at least 2 characters.",
    "string.max": "Area name cannot exceed 80 characters.",
    "any.required": "Area name is required.",
  }),

  pincodes: Joi.array()
    .items(
      Joi.string()
        .trim()
        .pattern(/^[1-9][0-9]{5}$/)
        .messages({
          "string.base": "Each pincode must be a string.",
          "string.empty": "Pincode cannot be empty.",
          "string.pattern.base":
            "Pincode must be a valid 6-digit Indian PIN code.",
          "any.required": "Pincode is required.",
        }),
    )
    .min(1)
    .max(20)
    .required()
    .messages({
      "array.base": "Pincodes must be provided as an array.",
      "array.min": "At least one pincode is required for an area.",
      "array.max": "An area cannot have more than 20 pincodes.",
      "array.includes": "All pincodes must contain valid values.",
      "any.required": "Pincodes are required.",
    }),
})
  .options({
    abortEarly: false,
    stripUnknown: true,
  })
  .messages({
    "object.base": "Each area must be a valid object.",
    "object.unknown": "Unknown field '{{#label}}' is not allowed.",
  });

export const listCitiesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1).messages({
    "number.base": "Page must be a valid number.",
    "number.empty": "Page cannot be empty.",
    "number.integer": "Page must be an integer.",
    "number.min": "Page must be at least 1.",
    "number.max": "Page cannot exceed 10000.",
  }),

  search: Joi.string().trim().max(60).allow("").default("").messages({
    "string.base": "Search must be a valid string.",
    "string.max": "Search cannot exceed 60 characters.",
  }),

  status: Joi.string()
    .valid("all", "active", "hidden")
    .default("all")
    .messages({
      "string.base": "Status must be a valid string.",
      "any.only": "Invalid status. Allowed values are all, active, and hidden.",
    }),
}).messages({
  "object.base": "Query parameters must be a valid object.",
  "object.unknown": "Unknown query parameter '{{#label}}' is not allowed.",
});

export const updateCityStatusSchema = Joi.object({
  is_active: Joi.boolean().strict().required().messages({
    "boolean.base": "Active status must be a boolean (true or false)",
    "any.required": "Active status is required",
  }),
}).messages({
  "object.base": "Request body must be a valid object",
});

export const areaIdParamSchema = Joi.object({
  areaId: Joi.string().hex().length(24).required().messages({
    "string.empty": "Area ID is required",
    "string.hex": "Invalid Area ID",
    "string.length": "Invalid Area ID",
    "any.required": "Area ID is required",
  }),
});
export const updateAreaStatusSchema = Joi.object({
  is_active: Joi.boolean().strict().required().messages({
    "boolean.base": "Active status must be a boolean (true or false)",
    "any.required": "Active status is required",
  }),
}).messages({
  "object.base": "Request body must be a valid object",
});
