
const Stripe = require("stripe");
const Appointment = require("../models/Appointment");
const Transaction = require("../models/Transaction");

const getStripe = () => {
  if (
    !process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_SECRET_KEY === "your_stripe_secret_key"
  ) {
    throw new Error("Stripe Secret Key is not configured.");
  }

  return Stripe(process.env.STRIPE_SECRET_KEY);
};

// Stripe Webhook: Verify Successful Payment
const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;

  try {
    const stripe = getStripe();

    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (session.payment_status !== "paid") {
        return res.status(200).json({
          received: true,
          message: "Payment is not completed yet.",
        });
      }

      const appointmentId = session.metadata?.appointmentId;
      const customerId = session.metadata?.customerId;

      if (!appointmentId || !customerId) {
        return res.status(400).json({
          success: false,
          message: "Payment metadata is missing.",
        });
      }

      const appointment = await Appointment.findOne({
        _id: appointmentId,
        customer: customerId,
      });

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found.",
        });
      }

      const expectedAmount = Math.round(appointment.price * 100);

      if (
        session.amount_total !== expectedAmount ||
        session.currency !== "usd"
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment amount verification failed.",
        });
      }

      await Transaction.updateOne(
        { transactionId: session.id },
        {
          $setOnInsert: {
            customer: customerId,
            appointment: appointment._id,
            amount: session.amount_total / 100,
            currency: session.currency,
            transactionId: session.id,
            paymentStatus: "paid",
          },
        },
        { upsert: true }
      );

      appointment.paymentStatus = "paid";
      appointment.paymentIntentId = session.payment_intent || "";
      await appointment.save();
    }

    res.status(200).json({
      success: true,
      received: true,
    });
  } catch (error) {
    console.error("Stripe Webhook Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Webhook processing failed.",
    });
  }
};

module.exports = {
  handleStripeWebhook,
};
