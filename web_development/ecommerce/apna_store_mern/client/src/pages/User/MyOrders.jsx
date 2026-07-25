import React, { useEffect, useState } from 'react';
import axios from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get('/orders/my-orders', {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setOrders(res.data);
      } catch (err) {
        console.error('Error fetching orders:', err);
      }
    };
    fetchOrders();
  }, [user]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🧾 My Orders</h1>
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="border p-4 rounded shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Order ID:</span> {order._id}
              </div>
              <div className="text-gray-600 mb-2">Placed on: {new Date(order.createdAt).toLocaleString()}</div>
              <div className="text-green-700 font-medium mb-2">Status: {order.status}</div>
              <div>
                <ul className="list-disc ml-5">
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} × {item.qty} - ₹{item.price * item.qty}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-2 font-bold">Total: ₹{order.totalAmount}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
