import paymentRoutes from './routes/paymentRoutes.js';
import shiprocketRoutes from './routes/shiprocketRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log("MongoDB connected");
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running");
});

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Apna Store API Server', status: 'running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/shipping', shiprocketRoutes);
app.use('/api/orders', orderRoutes);
