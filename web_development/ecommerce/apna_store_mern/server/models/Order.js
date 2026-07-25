import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  products: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: Number,
    },
  ],
  totalAmount: Number,
  shippingInfo: {
    address: String,
    city: String,
    pinCode: String,
    state: String,
    phone: String,
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  isPaid: { type: Boolean, default: false },
  isShipped: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Order', orderSchema);
