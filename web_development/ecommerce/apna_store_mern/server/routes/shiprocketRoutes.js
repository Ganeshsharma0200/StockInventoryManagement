import express from 'express';
import { createShipment } from '../controllers/shippingController.js';

const router = express.Router();

router.post('/create-shipment', createShipment);

export default router;
