import React from 'react';
import { Link } from 'react-router-dom';

const OrderSuccess = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-3xl font-bold text-green-600 mb-4">🎉 Order Successful!</h1>
      <p className="text-gray-700 mb-6">
        Thank you for your purchase. Your order has been placed and is being processed.
      </p>
      <Link to="/my-orders" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition">
        View My Orders
      </Link>
    </div>
  );
};

export default OrderSuccess;
