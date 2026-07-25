import React, { useCallback, useEffect, useState } from 'react';
import axios from '../../api/axios';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const { admin } = useAdminAuth();

  const fetchDashboardStats = useCallback(async () => {
    if (!admin?.token) return;

    try {
      const res = await axios.get('/admin/dashboard', {
        headers: { Authorization: `Bearer ${admin.token}` },
      });
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats', err);
    }
  }, [admin?.token]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📊 Admin Dashboard</h1>
      {!stats ? (
        <p>Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-blue-100 p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-blue-700">Users</h2>
            <p className="text-3xl font-bold">{stats.totalUsers}</p>
          </div>
          <div className="bg-green-100 p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-green-700">Orders</h2>
            <p className="text-3xl font-bold">{stats.totalOrders}</p>
          </div>
          <div className="bg-yellow-100 p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-yellow-700">Revenue</h2>
            <p className="text-3xl font-bold">₹{stats.totalRevenue}</p>
          </div>
          <div className="bg-purple-100 p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-purple-700">Products</h2>
            <p className="text-3xl font-bold">{stats.totalProducts}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
