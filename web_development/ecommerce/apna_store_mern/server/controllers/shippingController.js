import axios from 'axios';
import { getShiprocketToken } from '../config/shiprocket.js';

export const createShipment = async (req, res) => {
  try {
    const {
      order_id,
      order_date,
      pickup_location,
      billing_customer_name,
      billing_address,
      billing_city,
      billing_state,
      billing_pincode,
      billing_country,
      billing_email,
      billing_phone,
      order_items,
      payment_method,
      total_amount,
    } = req.body;

    const token = await getShiprocketToken();

    const shipmentData = {
      order_id,
      order_date,
      pickup_location,
      channel_id: "", // optional
      billing_customer_name,
      billing_address,
      billing_city,
      billing_state,
      billing_pincode,
      billing_country,
      billing_email,
      billing_phone,
      order_items,
      payment_method,
      shipping_charges: 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: total_amount,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 1,
    };

    const response = await axios.post(
      'https://apiv2.shiprocket.in/v1/external/orders/create/adhoc',
      shipmentData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    res.status(200).json({ success: true, shipment: response.data });
  } catch (error) {
    console.error('Shiprocket Error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Shipment creation failed', error });
  }
};
