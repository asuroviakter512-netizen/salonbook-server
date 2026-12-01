
require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createCustomer = async () => {
  try {
    const customerEmail = "customer@example.com";
    const customerPassword = process.env.CUSTOMER_PASSWORD;

    if (!customerPassword || customerPassword.length < 8) {
      throw new Error(
        "Please set CUSTOMER_PASSWORD in your .env file (minimum 8 characters)."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");

    const existingCustomer = await User.findOne({
      email: customerEmail,
    });

    if (existingCustomer) {
      console.log("Customer account already exists!");
    } else {
      const hashedPassword = await bcrypt.hash(customerPassword, 12);

      await User.create({
        name: "SalonBook Customer",
        email: customerEmail,
        password: hashedPassword,
        role: "customer",
      });

      console.log("Customer account created successfully!");
    }
  } catch (error) {
    console.error("Customer Setup Error:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createCustomer();
