
const express = require("express");
const router = express.Router();

const {
  upload,
  uploadImage,
} = require("../controllers/uploadController");

const verifyToken = require("../middleware/verifyToken");

// Authenticated users can upload profile images
router.post(
  "/",
  verifyToken,
  upload.single("image"),
  uploadImage
);

module.exports = router;
