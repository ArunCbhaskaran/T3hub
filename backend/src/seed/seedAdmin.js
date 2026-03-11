import mongoose from "mongoose";
import env from "../config/env.js";
import User from "../models/user.model.js";
import hashUtil from "../utils/hash.js";
import db from "../config/db.js";

const seedAdmin = async () => {
  try {
    await db.connect();

    const adminEmail = "admin@gamingplatform.com";
    const adminPassword = "admin123";

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("Admin user already exists.");
    } else {
      const hashedPassword = await hashUtil.hash(adminPassword, 12);
      await User.create({
        username: "admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        status: "Active",
      });
      console.log("Admin user created successfully.");
    }

    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin user:", error);
    process.exit(1);
  }
};

seedAdmin();
