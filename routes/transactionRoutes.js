
const express = require("express");

const router = express.Router();

const {
  getAllTransactions,
} = require("../controllers/transactionController");

const verifyToken = require("../middleware/verifyToken");
const verifyAdmin = require("../middleware/verifyAdmin");

// Admin: Get All Transactions
router.get("/", verifyToken, verifyAdmin, getAllTransactions);

module.exports = router;
