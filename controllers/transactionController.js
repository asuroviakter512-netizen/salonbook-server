
const Transaction = require("../models/Transaction");

// Admin: Get All Transactions
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("customer", "name email")
      .populate("appointment", "appointmentDate appointmentTime status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch transactions.",
      error: error.message,
    });
  }
};

module.exports = {
  getAllTransactions,
};
