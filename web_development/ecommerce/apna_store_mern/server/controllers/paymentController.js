import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpay = process.env.RAZORPAY_KEY_ID ? new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
}) : null;

export const createOrder = async (req, res) => {
  const { amount, currency, receipt } = req.body;

  const options = {
    amount,
    currency,
    receipt,
    payment_capture: 1,
  };

  try {
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
