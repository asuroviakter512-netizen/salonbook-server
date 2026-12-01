
const Stripe = require("stripe");
const Appointment = require("../models/Appointment");

// Initialize Stripe only when payment is requested
const getStripe = () => {
  if (
    !process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_SECRET_KEY === "your_stripe_secret_key"
  ) {
    throw new Error("Stripe Secret Key is not configured.");
  }

  return Stripe(process.env.STRIPE_SECRET_KEY);
};

// Customer: Create Stripe Checkout Session
const createCheckoutSession = async (req, res) => {
  try {
    const stripe = getStripe();

    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID is required.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      customer: req.user.id,
    }).populate("service", "name");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (!appointment.service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    if (appointment.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be paid.",
      });
    }

    if (appointment.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "This appointment is already paid.",
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: appointment.service.name,
            },
            unit_amount: Math.round(appointment.price * 100),
          },
          quantity: 1,
        },
      ],

      metadata: {
        appointmentId: appointment._id.toString(),
        customerId: req.user.id,
      },

      success_url:
        "http://localhost:3000/dashboard?payment=success",

      cancel_url:
        "http://localhost:3000/dashboard?payment=cancelled",
    });

    res.status(200).json({
      success: true,
      message: "Checkout session created successfully!",
      checkoutUrl: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create checkout session.",
      error: error.message,
    });
  }
};

module.exports = {
  createCheckoutSession,
};
