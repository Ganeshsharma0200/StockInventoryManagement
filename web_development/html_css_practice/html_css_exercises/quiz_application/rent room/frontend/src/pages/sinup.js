import React, { useState } from "react";
import '../style/App.css'

const SignupForm = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    // Handle form submission (e.g., send data to backend)
    console.log("Form Data:", formData);
  };


  return (
    <body>
    <form onSubmit={handleSubmit}>
      <h2 style={{ textAlign: "center" }}>Signup Form</h2>
      <input
        type="email"
        name="email"
        placeholder="Email Address"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
      />
      <button type="submit">
        Signup
      </button>
      <p>
        Already have an account? <a href="/login">Login</a>
      </p>
    </form>
    </body>
  );
};

export default SignupForm;