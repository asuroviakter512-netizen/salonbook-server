
const express = require("express");

const router = express.Router();

const {
  createAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getAllAppointments,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

const verifyToken = require("../middleware/verifyToken");
const verifyAdmin = require("../middleware/verifyAdmin");

// Customer Routes
router.post("/", verifyToken, createAppointment);
router.get("/my-appointments", verifyToken, getMyAppointments);
router.patch("/:id/cancel", verifyToken, cancelMyAppointment);

// Admin Routes
router.get("/admin/all", verifyToken, verifyAdmin, getAllAppointments);
router.patch(
  "/admin/:id/status",
  verifyToken,
  verifyAdmin,
  updateAppointmentStatus
);

module.exports = router;
