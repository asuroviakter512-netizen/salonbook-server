
const Service = require("../models/Service");

// Get All Active Services
const getAllServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch services.",
      error: error.message,
    });
  }
};

// Get Single Service
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch service.",
      error: error.message,
    });
  }
};

// Admin: Get All Services
const getAdminServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch services.",
      error: error.message,
    });
  }
};

// Admin: Create Service
const createService = async (req, res) => {
  try {
    const { name, category, description, price, duration, image } = req.body;

    if (
      !name ||
      !category ||
      !description ||
      price === undefined ||
      duration === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required service information.",
      });
    }

    const service = await Service.create({
      name,
      category,
      description,
      price,
      duration,
      image: image || "",
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully!",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create service.",
      error: error.message,
    });
  }
};

// Admin: Update Service
const updateService = async (req, res) => {
  try {
    const { isActive, ...updates } = req.body;

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully!",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update service.",
      error: error.message,
    });
  }
};

// Admin: Activate / Deactivate Service
const toggleServiceStatus = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    service.isActive = !service.isActive;
    await service.save();

    res.status(200).json({
      success: true,
      message: "Service status updated successfully!",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update service status.",
      error: error.message,
    });
  }
};

// Admin: Delete Service
const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete service.",
      error: error.message,
    });
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  getAdminServices,
  createService,
  updateService,
  toggleServiceStatus,
  deleteService,
};
