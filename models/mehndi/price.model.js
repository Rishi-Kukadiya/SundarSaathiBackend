import mongoose from "mongoose";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugField = {
  type: String,
  lowercase: true,
  trim: true,
  match: [SLUG_REGEX, "Invalid slug format"],
};

const imagesValid = {
  validator: (urls) =>
    Array.isArray(urls) &&
    urls.length >= 1 &&
    urls.length <= 5 &&
    new Set(urls).size === urls.length && // no repeated URL inside one design
    urls.every((u) => /^https:\/\/\S+$/.test(u)),
  message: "Images must be 1 to 5 unique https URLs",
};

const maxLength = (max) => ({
  validator: (arr) => arr.length <= max && new Set(arr).size === arr.length,
  message: `At most ${max} unique values allowed`,
});

const mehndiDesignSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },

    images: {
      type: [{ type: String, trim: true }],
      required: true,
      validate: imagesValid,
    },

    style: { ...slugField, required: true }, // one style per design
    occasion: { type: [slugField], default: [], validate: maxLength(6) },
    motifs: { type: [slugField], default: [], validate: maxLength(15) },
    coverage: { ...slugField, required: true },
    application_area: {
      type: String,
      required: true,
      enum: ["single-hand", "both-hand", "single-leg", "both-leg"],
    },
    complexity: {
      type: String,
      required: true,
      enum: ["basic", "medium", "intricate"],
    },


    estimated_time_mins: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Must be a whole number",
      },
    },

    
    artist_payout_paise: {
      type: Number,
      required: true,
      min: 1,
      select: false,
      validate: {
        validator: Number.isInteger,
        message: "Must be a whole number of paise",
      },
    },

    likes_count: { type: Number, default: 0, min: 0 },
    is_active: { type: Boolean, default: true },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

mehndiDesignSchema.index({ images: 1 }, { unique: true });
mehndiDesignSchema.index({ title: "text", description: "text" });
mehndiDesignSchema.index({ is_active: 1, likes_count: -1 });
mehndiDesignSchema.index({ is_active: 1, created_at: -1 });
mehndiDesignSchema.index({ is_active: 1, style: 1 });
mehndiDesignSchema.index({ is_active: 1, coverage: 1 });
mehndiDesignSchema.index({ is_active: 1, occasion: 1 });
mehndiDesignSchema.index({ is_active: 1, motifs: 1 });

const MehndiDesign = mongoose.model("MehndiDesign", mehndiDesignSchema);
export default MehndiDesign ; 
