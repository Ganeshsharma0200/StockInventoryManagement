// client/src/pages/User/Home.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Fetch products from backend
    const fetchProducts = async () => {
      try {
        const response = await axios.get('/api/products'); // Adjust backend URL as needed
        setProducts(Array.isArray(response.data) ? response.data : response.data.products || []);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setProducts([]);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">🛍️ Welcome to Apna Store</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((product) => (
          <Link
            to={`/product/${product._id}`}
            key={product._id}
            className="border p-4 rounded shadow hover:shadow-lg transition"
          >
            <img
              src={product.image || product.images?.[0] || '/vite.svg'}
              alt={product.name}
              className="w-full h-40 object-cover mb-2 rounded"
            />
            <h2 className="text-xl font-semibold">{product.name}</h2>
            <p className="text-green-600 font-bold">₹{product.price}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
