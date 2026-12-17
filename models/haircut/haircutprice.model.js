import mongoose from "mongoose";

const haircutStyleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique : true , 
      minlength: 2,
      maxlength: 120,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },

    // one pasted image link, unique across all styles
    image: {
      type: String, 
      required: true,
      trim: true,
      maxlength: 2000,
      validate: {
        validator: (url) => /^https:\/\/\S+$/.test(url),
        message: "Image must be an https URL",
      },
    },

    // for one person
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

    is_active: { type: Boolean, default: true },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

haircutStyleSchema.index({ image: 1 }, { unique: true }); // an image link can belong to only one style
haircutStyleSchema.index({ is_active: 1, created_at: -1 });

export default mongoose.model("HaircutStyle", haircutStyleSchema);
