import mongoose from "mongoose";

const mehndiLikeSchema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    design_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MehndiDesign",
      required: true,
    },
    type: { type: String, required: true, enum: ["like", "wishlist"] },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } },
);

mehndiLikeSchema.index(
  { customer_id: 1, design_id: 1, type: 1 },
  { unique: true },
);

mehndiLikeSchema.index({ customer_id: 1, type: 1, created_at: -1 });
mehndiLikeSchema.index({ design_id: 1, type: 1 });

export default mongoose.model("MehndiLike", mehndiLikeSchema);
