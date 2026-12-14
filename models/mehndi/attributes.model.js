import mongoose from "mongoose";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const mehndiAttributeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ["style", "occasion", "motif", "coverage"],
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, "Invalid slug format"],
    },
    label: { type: String, required: true, trim: true },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

mehndiAttributeSchema.index({ type: 1, slug: 1 }, { unique: true });
const MehndiAttribute = mongoose.model("MehndiAttribute", mehndiAttributeSchema);
export default MehndiAttribute ; 