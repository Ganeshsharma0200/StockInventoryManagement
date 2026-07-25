import React, { useCallback, useEffect, useState } from 'react';
import axios from '../../api/axios';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const { admin } = useAdminAuth();

  const fetchOrders = useCallback(async () => {
    if (!admin?.token) return;

    try {
      const res = await axios.get('/admin/orders', {
        headers: { Authorization: `Bearer ${admin.token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  }, [admin?.token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id, newStatus) => {
    if (!admin?.token) return;

    try {
      await axios.put(
        `/admin/orders/${id}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${admin.token}` },
        }
      );
      fetchOrders(); // Refresh list
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">📦 Manage Orders</h1>
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-medium">Order ID:</span> {order._id}
              </div>
              <div className="text-gray-500 text-sm mb-1">
                User: {order.user?.name || 'Guest'} | {order.user?.email}
              </div>
              <div className="text-gray-500 text-sm mb-1">
                Total: ₹{order.totalAmount} | Placed: {new Date(order.createdAt).toLocaleString()}
              </div>
              <div className="mb-2">
                Items:
                <ul className="list-disc ml-6 text-sm text-gray-600">
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} × {item.qty}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mb-2 font-semibold">
                Status:{" "}
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order._id, e.target.value)}
                  className="border rounded px-2 py-1"
                >
                  <option>Processing</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
