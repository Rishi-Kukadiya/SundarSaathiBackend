import Joi from "joi";

const cityIdParamSchema = Joi.object({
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
