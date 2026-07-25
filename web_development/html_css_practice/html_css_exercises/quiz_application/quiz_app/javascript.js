document.addEventListener('DOMContentLoaded', () => {
    const heading = document.querySelector('.heading');
    heading.style.opacity = '0';
    heading.style.transform = 'translateY(-20px)';

    setTimeout(() => {
        heading.style.transition = 'opacity 1s ease, transform 1s ease';
        heading.style.opacity = '1';
        heading.style.transform = 'translateY(0)';
    }, 200);

    const buttons = document.querySelectorAll('.btn-submit, .nav-btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.style.boxShadow = '0px 4px 15px rgba(0, 0, 0, 0.2)';
        });
        button.addEventListener('mouseleave', () => {
            button.style.boxShadow = 'none';
        });
    });
});




document.getElementById('signup-form').addEventListener('submit', function (event) {
    event.preventDefault(); // Prevent form from submitting by default
  
    // Collect form input values
    const name = document.getElementById('fname').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    const termsAccepted = document.getElementById('terms').checked;
  
    // Basic validation checks
    if (!name) {
      alert('Please enter your name');
      return;
    }
  
    // Check if email is valid
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      alert('Please enter a valid email');
      return;
    }
  
    // Check if password meets minimum length requirements
    if (password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }
  
    // Confirm that passwords match
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
  
    // Check if terms are accepted
    if (!termsAccepted) {
      alert('You must accept the terms and conditions');
      return;
    }
  
    // If all validations pass, send data to the backend
    registerUser(name, email, password);
  });
  
  // Function to send registration data to backend
  async function registerUser(name, email, password) {
    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name, email: email, password: password }),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        alert('Registration successful');
        window.location.href = 'login.html'; // Redirect to login page
      } else {
        alert(data.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Error during registration:', error);
      alert('An error occurred. Please try again later.');
    }
  }

  


  document.querySelector('.form').addEventListener('submit', async function (event) {
    event.preventDefault();
  
    // Get the input values
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
  
    // Basic validation for empty fields
    if (!username || !password) {
      alert('Please enter both username/email and password');
      return;
    }
  
    // Send login request to the backend
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username, password: password }), // Adjust for email or username as required
      });
  
      const data = await response.json();
  
      if (response.ok) {
        // Store token if login is successful
        localStorage.setItem('token', data.token);
        alert('Login successful');
        // Redirect to dashboard or another protected page
        window.location.href = 'dashboard.html';
      } else {
        // Handle server validation error
        alert(data.error || 'Invalid login credentials');
      }
    } catch (error) {
      console.error('Error during login:', error);
      alert('Error logging in. Please try again later.');
    }
  });
  