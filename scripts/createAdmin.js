
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import admin from "../models/admin.model.js";

const rl = readline.createInterface({ input, output });

const createAdmin = async () => {
  try {
    const email = "kukadiyarishi895@gmail.com";
    const name = "Rishi";

    // Ask for the password without putting it in the script.
    const password = await rl.question("Enter initial admin password: ");
    const phone = await rl.question("Enter admin's 10-digit phone number: ");

    if (!password || password.length < 8 || password.length > 64) {
      throw new Error("Password must contain between 8 and 64 characters.");
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new Error("Please enter a valid 10-digit Indian mobile number.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB.");

    const existingAdmin = await admin.findOne({
      $or: [{ email }, { singleton: "admin" }, { phone }],
    });

    if (existingAdmin) {
      console.log(
        "An admin record already exists. No new account was created."
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await admin.create({
      singleton: "admin",
      name,
      email,
      phone,
      password: hashedPassword,
      status: "active",
    });

    console.log("Admin account created successfully.");
    console.log("Email:", email);
    console.log("Status: active");
    console.log("Password: securely hashed and stored.");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
};

createAdmin();
