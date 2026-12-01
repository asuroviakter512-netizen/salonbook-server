
const multer = require("multer");
const FormData = require("form-data");
const axios = require("axios");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

const uploadImage = async (req, res) => {
  try {
    if (!process.env.IMGBB_API_KEY ||
        process.env.IMGBB_API_KEY === "your_imgbb_api_key") {
      return res.status(500).json({
        success: false,
        message: "ImgBB API key is not configured.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    const formData = new FormData();
    formData.append("image", req.file.buffer.toString("base64"));

    const response = await axios.post(
      "https://api.imgbb.com/1/upload",
      formData,
      {
        params: {
          key: process.env.IMGBB_API_KEY,
        },
        headers: formData.getHeaders(),
      }
    );

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully!",
      imageUrl: response.data.data.url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Image upload failed.",
      error: error.message,
    });
  }
};

module.exports = {
  upload,
  uploadImage,
};
