// client/src/pages/User/ProductDetail.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams(); // Product ID from URL
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // Fetch product details by ID
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error('Error fetching product:', err);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    // TODO: Add to cart logic using context or localStorage
    alert('🛒 Product added to cart!');
  };

  if (!product) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4 grid md:grid-cols-2 gap-6">
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-96 object-cover rounded"
      />
      <div>
        <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
        <p className="text-gray-700 mb-4">{product.description}</p>
        <p className="text-green-600 text-xl font-bold mb-4">₹{product.price}</p>
        <button
          onClick={handleAddToCart}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
