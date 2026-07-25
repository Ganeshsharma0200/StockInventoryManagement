import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Inventory = () => {
  const [products, setProducts] = useState([]);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('/api/admin/inventory'); // your backend route
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  };

  const updateStock = async (productId, change) => {
    try {
      await axios.put(`/api/admin/inventory/${productId}`, { change });
      fetchInventory();
    } catch (err) {
      console.error('Stock update failed:', err);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Inventory Management</h2>
      <table className="w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2">Product</th>
            <th className="p-2">Stock</th>
            <th className="p-2">Update</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id} className="border-t">
              <td className="p-2">{p.name}</td>
              <td className={`p-2 ${p.stock < 5 ? 'text-red-600' : ''}`}>{p.stock}</td>
              <td className="p-2 space-x-2">
                <button
                  onClick={() => updateStock(p._id, +1)}
                  className="px-3 py-1 bg-green-500 text-white rounded"
                >
                  +1
                </button>
                <button
                  onClick={() => updateStock(p._id, -1)}
                  className="px-3 py-1 bg-red-500 text-white rounded"
                >
                  -1
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Inventory;
