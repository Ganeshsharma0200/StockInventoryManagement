// client/src/pages/User/Profile.jsx
import React, { useState, useEffect } from 'react';

const Profile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // For demo: fetch user from localStorage (simulate login)
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Your Profile</h2>
      {user ? (
        <div className="bg-white shadow p-6 rounded-md">
          <div className="mb-4">
            <label className="font-semibold">Name:</label>
            <p>{user.name}</p>
          </div>
          <div className="mb-4">
            <label className="font-semibold">Email:</label>
            <p>{user.email}</p>
          </div>
          <div className="mb-4">
            <label className="font-semibold">Phone:</label>
            <p>{user.phone || 'Not provided'}</p>
          </div>
          <div className="mb-4">
            <label className="font-semibold">Address:</label>
            <p>{user.address || 'Not provided'}</p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-4 bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      ) : (
        <p className="text-gray-600">You are not logged in.</p>
      )}
    </div>
  );
};

export default Profile;
