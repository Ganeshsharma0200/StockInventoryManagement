import express from 'express';
import { saveOrder } from '../controllers/orderController.js';
import Order from '../models/Order.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/create', saveOrder);
router.get('/my-orders', authMiddleware, async (req, res) => {
    const orders = await Order.find({ user: req.user._id });
    res.json(orders);
  });
  

export default router;
