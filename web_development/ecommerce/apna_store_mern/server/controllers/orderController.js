import Order from '../models/Order.js';

export const saveOrder = async (req, res) => {
  try {
    const {
      userId,
      products,
      totalAmount,
      shippingInfo,
      razorpayOrderId,
      razorpayPaymentId,
    } = req.body;

    const order = new Order({
      user: userId,
      products,
      totalAmount,
      shippingInfo,
      razorpayOrderId,
      razorpayPaymentId,
      isPaid: true,
    });

    await order.save();
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
