import mongoose from "mongoose";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const imagesValid = {
  validator: (urls) =>
    Array.isArray(urls) &&
    urls.length <= 5 &&
    new Set(urls).size === urls.length &&
    urls.every((u) => /^https:\/\/\S+$/.test(u)),
  message: "Images must be up to 5 unique https URLs",
};

const facialServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      match: [SLUG_REGEX, "Invalid slug format"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    images: {
      type: [{ type: String, trim: true }],
      default: [],
      validate: imagesValid,
    },
    duration_mins: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
      validate: {
        validator: Number.isInteger,
        message: "Duration must be a whole number of minutes",
      },
    },
    base_price: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Base price must be a whole number of paise",
      },
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

facialServiceSchema.index({ is_active: 1, created_at: -1 });
facialServiceSchema.index({ created_at: -1 });
facialServiceSchema.index({ name: 1 });

const FacialService = mongoose.model("FacialService", facialServiceSchema);
export default FacialService;
