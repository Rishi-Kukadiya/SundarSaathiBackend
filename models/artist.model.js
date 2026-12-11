import mongoose from "mongoose";
import validator from "validator";

const artistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: validator.isEmail,
        message: "Invalid email address",
      },
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Invalid phone number"],
    },
    password: { type: String, required: true, select: false },
    service_ids: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    ],
    city_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "City",
      required: true,
      index: true,
    },
    area_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Area",
      required: true,
      index: true,
    },
    isTermConditionAccepted: {
      type: Boolean,
      default: true,
    },
    profile_status: {
      type: String,
      enum: ["pending", "active", "suspended"],
      default: "pending",
      index: true,
    },
    email_verified: { type: Boolean, default: false },
    phone_verified: { type: Boolean, default: false },
    verified_at: { type: Date, default: null },
    call_attempts: { type: Number, default: 0, min: 0, max: 3 },
    last_call_attempt_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

artistSchema.index({ profile_status: 1, created_at: 1 });
const artist = mongoose.model("Artist", artistSchema);
export default artist;
