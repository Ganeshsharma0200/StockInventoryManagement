import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const WaterDroplet = ({ style }) => (
  <div
    className="absolute rounded-full bg-white/30 backdrop-blur-sm animate-droplet"
    style={style}
  />
);

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [droplets, setDroplets] = useState([]);
  const [isHovered, setIsHovered] = useState(null);

  useEffect(() => {
    // Generate random water droplets
    const newDroplets = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      style: {
        width: `${Math.random() * 30 + 10}px`,
        height: `${Math.random() * 30 + 10}px`,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 3}s`,
        animationDuration: `${Math.random() * 2 + 2}s`,
      },
    }));
    setDroplets(newDroplets);
  }, []);
  
  const slides = [
    {
      image: 'https://via.placeholder.com/1200x500?text=New+Collection',
      title: 'Everything You Need, All in One Pot',
      description: 'Shop from thousands of trusted products delivered to your door',
      link: '/products',
      buttonText: 'Start Shopping'
    },
    {
      image: 'https://via.placeholder.com/1200x500?text=Special+Offers',
      title: 'Limited Time Offers',
      description: 'Don\'t miss out on amazing deals! Up to 50% off.',
      link: '/products',
      buttonText: 'View Deals'
    }
  ];

  const featuredProducts = [
    {
      id: 1,
      title: 'Premium Headphones',
      description: 'High-quality wireless headphones with noise cancellation.',
      price: '$299.99',
      image: 'https://via.placeholder.com/300x200?text=Premium+Headphones'
    },
    {
      id: 2,
      title: 'Smart Watch',
      description: 'Feature-rich smartwatch with health monitoring.',
      price: '$199.99',
      image: 'https://via.placeholder.com/300x200?text=Smart+Watch'
    },
    {
      id: 3,
      title: 'Laptop Pro',
      description: 'Powerful laptop for professionals and creators.',
      price: '$1299.99',
      image: 'https://via.placeholder.com/300x200?text=Laptop+Pro'
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-blue-50">
      {/* Animated Background Bubbles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {droplets.map((droplet) => (
          <WaterDroplet key={droplet.id} style={droplet.style} />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        {/* Hero Section */}
        <div className="glass-panel mb-12 h-[500px] group">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-500 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20">
                <div className="text-center text-white px-4 transform transition-transform duration-500 group-hover:scale-105">
                  <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">{slide.title}</h1>
                  <p className="text-xl md:text-2xl mb-8 drop-shadow">{slide.description}</p>
                  <Link
                    to={slide.link}
                    className="glass-button text-white px-8 py-3 rounded-full font-semibold"
                  >
                    {slide.buttonText}
                  </Link>
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={prevSlide}
            className="glass-button absolute left-4 top-1/2 -translate-y-1/2 text-white p-3 rounded-full z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={nextSlide}
            className="glass-button absolute right-4 top-1/2 -translate-y-1/2 text-white p-3 rounded-full z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Featured Products */}
        <section className="mb-12">
          <h2 className="text-4xl font-bold text-center mb-8 text-gray-800">Featured Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="glass-panel group"
                onMouseEnter={() => setIsHovered(index)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-48 object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-6 relative z-10">
                  <h3 className="text-xl font-semibold mb-2 text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                    {product.title}
                  </h3>
                  <p className="text-gray-600 mb-4 group-hover:text-gray-700 transition-colors duration-300">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-blue-600">{product.price}</span>
                    <Link
                      to={`/product/${product.id}`}
                      className="glass-button text-blue-600 px-6 py-2 rounded-lg"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Newsletter Signup */}
        <section className="glass-panel mb-12 p-8 hover-shine">
          <div className="text-center transform transition-transform duration-300 hover:scale-105">
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Stay Updated</h3>
            <p className="text-gray-600 mb-6">Subscribe to our newsletter for exclusive deals and updates</p>
            <form className="max-w-md mx-auto flex gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg bg-white/50 backdrop-blur-md border border-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover:bg-white/60"
              />
              <button
                type="submit"
                className="glass-button px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>

        {/* Promotional Banners */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel group hover-shine">
            <div className="p-8 text-white relative overflow-hidden bg-gradient-to-r from-blue-600/80 to-blue-400/80">
              <div className="relative z-10 transform transition-transform duration-300 group-hover:translate-x-2">
                <h3 className="text-2xl font-bold mb-4">Summer Sale!</h3>
                <p className="text-lg mb-6">Up to 50% off on selected items. Limited time offer!</p>
                <Link
                  to="/products"
                  className="glass-button text-white px-6 py-2 rounded-lg"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </div>
          <div className="backdrop-blur-lg bg-gradient-to-r from-purple-600/80 to-purple-400/80 rounded-xl shadow-lg overflow-hidden border border-white/50 group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="p-8 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-4">New Arrivals</h3>
                <p className="text-lg mb-6">Check out our latest collection of premium products!</p>
                <Link
                  to="/products"
                  className="inline-block bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-lg hover:bg-white/30 transition-all duration-300 border border-white/50 shadow-md hover:shadow-lg"
                >
                  Explore Now
                </Link>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-purple-400/20 group-hover:scale-110 transition-transform duration-300" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;