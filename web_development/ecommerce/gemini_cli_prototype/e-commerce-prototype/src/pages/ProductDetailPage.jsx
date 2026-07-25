import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

const products = [
  {
    id: 1,
    name: 'Product A',
    description: 'Detailed description for Product A. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    price: 29.99,
    images: ['https://via.placeholder.com/600x400?text=Product+A+Image+1', 'https://via.placeholder.com/600x400?text=Product+A+Image+2'],
    specs: ['Feature 1', 'Feature 2', 'Feature 3'],
    stock: 10,
    reviews: [
      { id: 1, user: 'John Doe', rating: 5, comment: 'Great product! Highly recommend.', date: '2024-01-15' },
      { id: 2, user: 'Jane Smith', rating: 4, comment: 'Good quality and fast shipping.', date: '2024-01-10' }
    ]
  },
  { id: 2, name: 'Product B', description: 'Detailed description for Product B. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.', price: 39.99, images: ['https://via.placeholder.com/600x400?text=Product+B+Image+1', 'https://via.placeholder.com/600x400?text=Product+B+Image+2'] },
  { id: 3, name: 'Product C', description: 'Detailed description for Product C. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.', price: 19.99, images: ['https://via.placeholder.com/600x400?text=Product+C+Image+1', 'https://via.placeholder.com/600x400?text=Product+C+Image+2'] },
  { id: 4, name: 'Product D', description: 'Detailed description for Product D.', price: 49.99, images: ['https://via.placeholder.com/600x400?text=Product+D+Image+1', 'https://via.placeholder.com/600x400?text=Product+D+Image+2'] },
  { id: 5, name: 'Product E', description: 'Detailed description for Product E.', price: 59.99, images: ['https://via.placeholder.com/600x400?text=Product+E+Image+1', 'https://via.placeholder.com/600x400?text=Product+E+Image+2'] },
  { id: 6, name: 'Product F', description: 'Detailed description for Product F.', price: 24.99, images: ['https://via.placeholder.com/600x400?text=Product+F+Image+1', 'https://via.placeholder.com/600x400?text=Product+F+Image+2'] },
];

const ProductDetailPage = () => {
  const { id } = useParams();
  const product = products.find((p) => p.id === parseInt(id));
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
          <p className="mt-2 text-gray-600">The product you're looking for doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= product.stock) {
      setQuantity(value);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <svg
        key={index}
        className={`w-5 h-5 ${index < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
        {/* Image gallery */}
        <div className="flex flex-col">
          <div className="aspect-w-3 aspect-h-2 rounded-lg overflow-hidden">
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-center object-cover"
            />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-4">
            {product.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-w-1 aspect-h-1 rounded-lg overflow-hidden ${selectedImage === index ? 'ring-2 ring-blue-500' : ''}`}
              >
                <img
                  src={image}
                  alt={`${product.name} ${index + 1}`}
                  className="w-full h-full object-center object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product info */}
        <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{product.name}</h1>
          
          <div className="mt-3">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl text-gray-900">${product.price.toFixed(2)}</p>
          </div>

          <div className="mt-6">
            <h3 className="sr-only">Description</h3>
            <p className="text-base text-gray-700">{product.description}</p>
          </div>

          <div className="mt-6">
            <div className="flex items-center">
              <h3 className="text-sm text-gray-600">Stock:</h3>
              <p className="ml-2 text-sm text-gray-900">{product.stock} units available</p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center space-x-3">
              <label htmlFor="quantity" className="text-sm font-medium text-gray-700">Quantity</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={handleQuantityChange}
                className="shadow-sm rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            <button
              type="button"
              className="mt-6 w-full bg-blue-600 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Add to Cart
            </button>
          </div>

          {/* Product features */}
          <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900">Features</h3>
            <ul className="mt-4 space-y-2">
              {product.specs.map((spec, index) => (
                <li key={index} className="flex items-center text-gray-600">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {spec}
                </li>
              ))}
            </ul>
          </div>

          {/* Reviews */}
          <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900">Customer Reviews</h3>
            <div className="mt-4 space-y-6">
              {product.reviews.map((review) => (
                <div key={review.id} className="border-t border-gray-200 pt-4">
                  <div className="flex items-center mb-2">
                    <div className="flex items-center">
                      {renderStars(review.rating)}
                    </div>
                    <p className="ml-2 text-sm text-gray-500">{review.date}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{review.user}</p>
                  <p className="mt-2 text-gray-600">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;