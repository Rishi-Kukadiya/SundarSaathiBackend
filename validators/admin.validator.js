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
