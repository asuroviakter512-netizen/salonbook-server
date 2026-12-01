
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  toggleUserBlock,
  getMyProfile,
  updateMyProfile,
} = require("../controllers/userController");

const verifyToken = require("../middleware/verifyToken");
const verifyAdmin = require("../middleware/verifyAdmin");

// Customer/Admin: Own Profile
router.get("/profile", verifyToken, getMyProfile);
router.patch("/profile", verifyToken, updateMyProfile);

// Admin: Manage Customers
router.get("/", verifyToken, verifyAdmin, getAllUsers);
router.patch("/:id/block", verifyToken, verifyAdmin, toggleUserBlock);

module.exports = router;
