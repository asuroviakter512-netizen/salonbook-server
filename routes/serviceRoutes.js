
const express = require("express");

const router = express.Router();

const {
  getAllServices,
  getServiceById,
  getAdminServices,
  createService,
  updateService,
  toggleServiceStatus,
  deleteService,
} = require("../controllers/serviceController");

const verifyToken = require("../middleware/verifyToken");
const verifyAdmin = require("../middleware/verifyAdmin");

// Public Routes
router.get("/", getAllServices);
router.get("/:id", getServiceById);

// Admin Routes
router.get("/admin/all", verifyToken, verifyAdmin, getAdminServices);
router.post("/", verifyToken, verifyAdmin, createService);
router.patch("/:id", verifyToken, verifyAdmin, updateService);
router.patch("/:id/status", verifyToken, verifyAdmin, toggleServiceStatus);
router.delete("/:id", verifyToken, verifyAdmin, deleteService);

module.exports = router;
