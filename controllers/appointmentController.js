
const Appointment = require("../models/Appointment");
const Service = require("../models/Service");

// Customer: Create Appointment
const createAppointment = async (req, res) => {
  try {
    const {
      serviceId,
      appointmentDate,
      appointmentTime,
      phone,
      notes,
    } = req.body;

    if (
      !serviceId ||
      !appointmentDate ||
      !appointmentTime ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Service, date, time and phone number are required.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or inactive.",
      });
    }

    const date = new Date(appointmentDate);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future appointment date.",
      });
    }

    const appointment = await Appointment.create({
      customer: req.user.id,
      service: service._id,
      appointmentDate: date,
      appointmentTime,
      phone: phone.trim(),
      notes: notes?.trim() || "",
      price: service.price,
    });

    res.status(201).json({
      success: true,
      message: "Appointment requested successfully!",
      appointment,
    });
  } catch (error) {
    console.error("Create Appointment Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create appointment.",
      error: error.message,
    });
  }
};

// Customer: Get Own Appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      customer: req.user.id,
    })
      .populate("service", "name category price duration image")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your appointments.",
      error: error.message,
    });
  }
};

// Customer: Cancel Own Pending Appointment
const cancelMyAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      customer: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending appointments can be cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully!",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to cancel appointment.",
      error: error.message,
    });
  }
};

// Admin: Get All Appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("customer", "name email")
      .populate("service", "name category price duration")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch appointments.",
      error: error.message,
    });
  }
};

// Admin: Update Appointment Status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["confirmed", "cancelled", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (status === "confirmed" && appointment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending appointments can be confirmed.",
      });
    }

    if (
      status === "cancelled" &&
      !["pending", "confirmed"].includes(appointment.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled.",
      });
    }

    if (status === "completed" && appointment.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be completed.",
      });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment status updated successfully!",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update appointment status.",
      error: error.message,
    });
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getAllAppointments,
  updateAppointmentStatus,
};
