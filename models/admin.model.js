import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    singleton: {
      type: String,
      enum: ["admin"],
      default: "admin",
      immutable: true,
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Invalid phone number"],
    },
    password: { type: String, required: true, select: false },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

const admin = mongoose.model("Admin", adminSchema);
export default admin;
