import mongoose from "mongoose";

const areaSchema = new mongoose.Schema(
  {
    city_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "City",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"],
    },
    pincodes: {
      type: [String],
      required: true,
      index: true,
      validate: {
        validator: (arr) => arr.every((p) => /^[1-9][0-9]{5}$/.test(p)),
        message: "Invalid pincodes",
      },
    },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

areaSchema.index({ city_id: 1, slug: 1 }, { unique: true });

const area = mongoose.model("Area", areaSchema);
export default area;
