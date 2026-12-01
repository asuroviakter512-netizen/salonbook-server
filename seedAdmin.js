
require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    const adminEmail = "admin@example.com";
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword || adminPassword.length < 8) {
      throw new Error(
        "Please set ADMIN_PASSWORD in your .env file (minimum 8 characters)."
      );
    }

    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      admin.role = "admin";
      await admin.save();

      console.log("Existing account updated to Admin successfully!");
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);

      await User.create({
        name: "SalonBook Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Admin account created successfully!");
    }
  } catch (error) {
    console.error("Admin Setup Error:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin();
