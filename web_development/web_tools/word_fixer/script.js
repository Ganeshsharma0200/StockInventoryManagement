// ========== Mobile Menu Toggle ==========
document.getElementById('mobileMenuBtn').addEventListener('click', function() {
  const mobileMenu = document.getElementById('mobileMenu');
  mobileMenu.classList.toggle('hidden');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('#mobileMenu a').forEach(link => {
  link.addEventListener('click', function() {
    document.getElementById('mobileMenu').classList.add('hidden');
  });
});

// ========== Form Handling ==========
document.getElementById('submitBtn').addEventListener('click', function(e) {
  e.preventDefault();
  
  const form = document.querySelector('form');
  const fullName = form.querySelector('input[type="text"]').value.trim();
  const mobileNumber = form.querySelector('input[type="tel"]').value.trim();
  const serviceType = form.querySelector('select').value;
  const address = form.querySelector('textarea').value.trim();
  
  // Validation
  if (!fullName) {
    alert('Please enter your full name');
    return;
  }
  if (!mobileNumber) {
    alert('Please enter your mobile number');
    return;
  }
  if (!/^\d{10}$/.test(mobileNumber.replace(/[^0-9]/g, ''))) {
    alert('Please enter a valid 10-digit mobile number');
    return;
  }
  if (!address) {
    alert('Please enter your address');
    return;
  }
  
  // Create WhatsApp message
  const message = `Hello Shivam, I want to book RO service.\n\n*Customer Details:*\nName: ${fullName}\nMobile: ${mobileNumber}\nAddress: ${address}\nService Type: ${serviceType}\n\nPlease confirm the service booking.\n\nThank you!`;
  
  // Send via WhatsApp
  const whatsappLink = `https://wa.me/919310256230?text=${encodeURIComponent(message)}`;
  window.open(whatsappLink, '_blank');
  
  // Reset form
  form.reset();
  alert('Opening WhatsApp... Please complete your booking there.');
});

// ========== Smooth Scroll for Navigation Links ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#' && href !== '#booking') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// ========== Button Handlers ==========
// "Book Your Service Now" button in Hero
document.querySelector('a[href="#booking"]').addEventListener('click', function(e) {
  e.preventDefault();
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// "Get Quote" button in New Installation card
const getQuoteBtn = document.querySelector('.bg-primary.text-on-primary.p-8 button');
if (getQuoteBtn) {
  getQuoteBtn.addEventListener('click', function() {
    const message = 'Hi Shivam, I want to get a quote for new RO installation. Please call me back.';
    const whatsappLink = `https://wa.me/919310256230?text=${encodeURIComponent(message)}`;
    window.open(whatsappLink, '_blank');
  });
}

// Service cards click handlers (optional)
document.querySelectorAll('.bg-white.p-8.rounded-xl').forEach(card => {
  card.addEventListener('click', function() {
    // Scroll to booking form
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ========== "Request Service" Button in Header ==========
document.querySelector('button:contains("Request Service")')?.addEventListener('click', function() {
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Alternative approach for the header button since :contains doesn't work
document.querySelectorAll('button').forEach(btn => {
  if (btn.textContent.includes('Request Service')) {
    btn.addEventListener('click', function() {
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
});

// ========== Page Load Effects ==========
window.addEventListener('load', function() {
  // Add fade-in animation to cards on load
  const cards = document.querySelectorAll('[class*="rounded-xl"]');
  cards.forEach((card, index) => {
    card.style.animation = `fadeIn 0.5s ease-in ${index * 0.1}s both`;
  });
});

// ========== Scroll Effects ==========
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (window.scrollY > 50) {
    header.classList.add('shadow-lg');
  } else {
    header.classList.remove('shadow-lg');
  }
});

// ========== Mobile Responsiveness ==========
document.addEventListener('DOMContentLoaded', function() {
  // Ensure touch-friendly buttons on mobile
  const buttons = document.querySelectorAll('button, a[href*="tel:"], a[href*="wa.me"]');
  buttons.forEach(btn => {
    btn.style.minHeight = 'max(44px, auto)'; // Touch-friendly size
  });
});

// ========== Quick Actions ==========
function openWhatsApp() {
  const message = 'Hi Shivam, I want to know more about your RO services.';
  const link = `https://wa.me/919310256230?text=${encodeURIComponent(message)}`;
  window.open(link, '_blank');
}

function callNow() {
  window.location.href = 'tel:+919310256230';
}

// Make functions globally available
window.openWhatsApp = openWhatsApp;
window.callNow = callNow;

console.log('Shri Shyam RO Service Website - Loaded Successfully');
console.log('WhatsApp: +91 9310256230');
console.log('Contact: Shivam');
