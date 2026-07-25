import React, { useEffect, useState } from 'react';
import { getAllOrders } from '@/api/Order';

const Orders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getAllOrders();
        setOrders(data);
      } catch (err) {
        console.error('Error fetching orders:', err);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">All Orders</h2>
      <div className="overflow-x-auto">
        <table className="w-full table-auto text-sm border shadow">
          <thead className="bg-gray-200 text-left">
            <tr>
              <th className="p-2">Order ID</th>
              <th className="p-2">User</th>
              <th className="p-2">Items</th>
              <th className="p-2">Total</th>
              <th className="p-2">Status</th>
              <th className="p-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b hover:bg-gray-50">
                <td className="p-2">{order._id}</td>
                <td className="p-2">{order.user?.name || 'Guest'}</td>
                <td className="p-2">
                  {order.items.map((item) => (
                    <div key={item.product}>
                      {item.title} × {item.quantity}
                    </div>
                  ))}
                </td>
                <td className="p-2">₹{order.total}</td>
                <td className="p-2">{order.status}</td>
                <td className="p-2">{new Date(order.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <div className="p-4">No orders found.</div>}
      </div>
    </div>
  );
};

export default Orders;
