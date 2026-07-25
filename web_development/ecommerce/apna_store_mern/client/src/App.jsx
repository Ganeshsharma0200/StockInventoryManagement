// client/src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

// User pages
import Home from './pages/User/Home';
import ProductDetail from './pages/User/ProductDetail';
import Cart from './pages/User/Cart';
import Profile from './pages/User/Profile';

// Admin pages - Commented out for now (missing dependencies)
// import AdminLogin from './pages/Admin/Login';
// import AdminDashboard from './pages/Admin/Dashboard';

// Driver pages - Commented out for now (files don't exist yet)
// import DriverLogin from './pages/Driver/Login';
// import DriverDashboard from './pages/Driver/Dashboard';

function App() {
  return (
    <Routes>
      {/* User Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/profile" element={<Profile />} />

      {/* Admin Routes - Commented out for now */}
      {/* <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} */}

      {/* Driver Routes - Commented out for now */}
      {/* <Route path="/driver/login" element={<DriverLogin />} />
      <Route path="/driver/dashboard" element={<DriverDashboard />} */}
    </Routes>
  );
}

export default App;
