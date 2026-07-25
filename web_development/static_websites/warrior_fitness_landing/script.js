/* ============================================
   WARRIOR FITNESS — Dynamic Interactions
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ---- Preloader ----
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 2000);
  });
  // Fallback in case load event already fired
  setTimeout(() => {
    preloader.classList.add('hidden');
  }, 2500);

  // ---- Custom Cursor ----
  const cursor = document.getElementById('customCursor');
  if (window.innerWidth > 768) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX - 10 + 'px';
      cursor.style.top = e.clientY - 10 + 'px';
    });

    const hoverTargets = document.querySelectorAll('a, button, .program-card, .gallery-item, .trainer-card, .pricing-card');
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  }

  // ---- Navbar Scroll Effect ----
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    
    if (scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    if (scrollY > 600) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  // ---- Back to Top ----
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---- Mobile Navigation ----
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // ---- Counter Animation ----
  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(counter => {
      if (counter.dataset.animated) return;
      
      const target = parseInt(counter.dataset.count);
      const duration = 2000;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        
        counter.textContent = current + (counter.textContent.includes('+') ? '+' : '');
        
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target + (target >= 50 ? '+' : '');
          counter.dataset.animated = 'true';
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  // ---- Scroll Reveal Animations ----
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        
        // Trigger counters if stats section is visible
        if (entry.target.closest('.stats') || entry.target.closest('.hero')) {
          animateCounters();
        }
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ---- Staggered reveal for grids ----
  document.querySelectorAll('.programs-grid .reveal, .trainers-grid .reveal, .testimonials-grid .reveal, .pricing-grid .reveal').forEach((el, index) => {
    el.style.transitionDelay = `${index * 0.15}s`;
  });

  // ---- Stats section observer ----
  const statsSection = document.getElementById('stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
        }
      });
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  // Hero stats observer
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
        }
      });
    }, { threshold: 0.3 });
    heroObserver.observe(heroStats);
  }

  // ---- Schedule Data ----
  const scheduleData = {
    mon: [
      { name: 'Morning Power Lift', time: '6:00 AM', trainer: 'Vikram Singh', duration: '60 min', spots: 'available' },
      { name: 'Cardio Blast', time: '8:00 AM', trainer: 'Rahul Sharma', duration: '45 min', spots: 'few' },
      { name: 'Full Body Strength', time: '10:00 AM', trainer: 'Amit Kumar', duration: '60 min', spots: 'available' },
      { name: 'HIIT Circuit', time: '5:00 PM', trainer: 'Rahul Sharma', duration: '45 min', spots: 'few' },
      { name: 'Evening Pump', time: '7:00 PM', trainer: 'Vikram Singh', duration: '75 min', spots: 'available' },
    ],
    tue: [
      { name: 'Chest & Triceps', time: '6:00 AM', trainer: 'Vikram Singh', duration: '60 min', spots: 'available' },
      { name: 'Fat Burn Express', time: '8:30 AM', trainer: 'Amit Kumar', duration: '45 min', spots: 'available' },
      { name: 'CrossFit WOD', time: '11:00 AM', trainer: 'Amit Kumar', duration: '60 min', spots: 'few' },
      { name: 'Back & Biceps', time: '5:30 PM', trainer: 'Vikram Singh', duration: '60 min', spots: 'available' },
      { name: 'Core Crusher', time: '8:00 PM', trainer: 'Rahul Sharma', duration: '30 min', spots: 'available' },
    ],
    wed: [
      { name: 'Legs & Glutes', time: '6:00 AM', trainer: 'Vikram Singh', duration: '75 min', spots: 'available' },
      { name: 'Yoga Flow', time: '9:00 AM', trainer: 'Rahul Sharma', duration: '60 min', spots: 'available' },
      { name: 'Olympic Lifting', time: '11:00 AM', trainer: 'Amit Kumar', duration: '60 min', spots: 'few' },
      { name: 'Functional Training', time: '5:00 PM', trainer: 'Rahul Sharma', duration: '45 min', spots: 'available' },
      { name: 'Beast Mode', time: '7:30 PM', trainer: 'Vikram Singh', duration: '90 min', spots: 'full' },
    ],
    thu: [
      { name: 'Shoulders & Arms', time: '6:00 AM', trainer: 'Vikram Singh', duration: '60 min', spots: 'available' },
      { name: 'Cardio Kickbox', time: '8:00 AM', trainer: 'Amit Kumar', duration: '45 min', spots: 'available' },
      { name: 'Weight Loss Special', time: '10:30 AM', trainer: 'Rahul Sharma', duration: '60 min', spots: 'few' },
      { name: 'Power Hour', time: '6:00 PM', trainer: 'Vikram Singh', duration: '60 min', spots: 'available' },
      { name: 'Stretching & Recovery', time: '8:30 PM', trainer: 'Rahul Sharma', duration: '30 min', spots: 'available' },
    ],
    fri: [
      { name: 'Full Body Friday', time: '6:00 AM', trainer: 'Vikram Singh', duration: '75 min', spots: 'available' },
      { name: 'Tabata Burn', time: '8:00 AM', trainer: 'Amit Kumar', duration: '30 min', spots: 'available' },
      { name: 'Upper Body Blast', time: '10:00 AM', trainer: 'Vikram Singh', duration: '60 min', spots: 'few' },
      { name: 'CrossFit Challenge', time: '5:00 PM', trainer: 'Amit Kumar', duration: '60 min', spots: 'full' },
      { name: 'Warrior Finale', time: '7:00 PM', trainer: 'Vikram Singh', duration: '90 min', spots: 'available' },
    ],
    sat: [
      { name: 'Weekend Warrior', time: '7:00 AM', trainer: 'Vikram Singh', duration: '90 min', spots: 'available' },
      { name: 'Group HIIT', time: '9:30 AM', trainer: 'Amit Kumar', duration: '45 min', spots: 'available' },
      { name: 'Open Gym', time: '11:00 AM', trainer: 'Rahul Sharma', duration: '120 min', spots: 'available' },
      { name: 'Community Workout', time: '4:00 PM', trainer: 'All Trainers', duration: '60 min', spots: 'few' },
    ],
  };

  function renderSchedule(day) {
    const tbody = document.getElementById('scheduleBody');
    const classes = scheduleData[day] || [];
    
    tbody.innerHTML = classes.map(cls => {
      let spotsClass = 'spots-available';
      let spotsText = 'Available';
      if (cls.spots === 'few') {
        spotsClass = 'spots-few';
        spotsText = 'Few Left';
      } else if (cls.spots === 'full') {
        spotsClass = 'spots-full';
        spotsText = 'Full';
      }

      return `
        <tr>
          <td><span class="class-name">${cls.name}</span></td>
          <td><span class="class-time">${cls.time}</span></td>
          <td><span class="class-trainer">${cls.trainer}</span></td>
          <td>${cls.duration}</td>
          <td><span class="class-spots ${spotsClass}">${spotsText}</span></td>
        </tr>
      `;
    }).join('');
  }

  // Initialize schedule
  renderSchedule('mon');

  // Schedule day buttons
  const dayButtons = document.querySelectorAll('.schedule-day-btn');
  dayButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      dayButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSchedule(btn.dataset.day);
    });
  });

  // ---- Contact Form ----
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:8px;">
        ✓ Message Sent!
      </span>
    `;
    submitBtn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    
    setTimeout(() => {
      submitBtn.innerHTML = originalText;
      submitBtn.style.background = '';
      contactForm.reset();
    }, 3000);
  });

  // ---- Particles Background ----
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() * 30 + 15; // Orange-ish hues
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  const particleCount = Math.min(80, Math.floor(window.innerWidth / 20));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 94, 26, ${0.05 * (1 - distance / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    connectParticles();
    animationId = requestAnimationFrame(animateParticles);
  }

  animateParticles();

  // ---- Smooth Scroll for Nav Links ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offsetTop = target.offsetTop - 80;
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  // ---- Parallax on Hero ----
  const heroSection = document.querySelector('.hero');
  const heroBgImg = document.querySelector('.hero-bg img');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      const scrolled = window.scrollY;
      if (heroBgImg) {
        heroBgImg.style.transform = `scale(1.1) translateY(${scrolled * 0.15}px)`;
      }
    }
  });

  // ---- Tilt Effect on Cards ----
  if (window.innerWidth > 768) {
    const tiltCards = document.querySelectorAll('.program-card, .trainer-card');
    
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        card.style.transition = 'transform 0.5s ease';
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'none';
      });
    });
  }

  // ---- Navbar Active Link Highlighting ----
  const sections = document.querySelectorAll('section[id]');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      const navLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`);
      
      if (navLink) {
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          navLink.style.color = '#ff5e1a';
        } else {
          navLink.style.color = '';
        }
      }
    });
  });

  // ---- Typing Effect for Hero Badge ----
  const heroBadge = document.querySelector('.hero-badge');
  if (heroBadge) {
    const text = heroBadge.textContent.trim();
    // Badge is already rendered, just add a subtle pulse
  }

  // ---- Number formatting ----
  function formatNumber(num) {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  // ---- Performance: Pause animations when tab not visible ----
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      animateParticles();
    }
  });
});
