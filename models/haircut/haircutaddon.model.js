// models/HaircutAddon.js
import mongoose from "mongoose";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const haircutAddonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unquie : true , 
      minlength: 2,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, "Invalid slug format"],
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

    estimated_time_mins: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Must be a whole number",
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

export default mongoose.model("HaircutAddon", haircutAddonSchema);
