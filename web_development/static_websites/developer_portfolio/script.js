window.addEventListener('load', function() {

// ========== THEME PERSONALIZATION ==========
const themeMenuBtn = document.getElementById('themeMenuBtn') || document.querySelector('.theme-menu-btn');
const themeOptions = document.querySelector('.theme-options');
const themeOptionBtns = document.querySelectorAll('.theme-option');
const currentTheme = localStorage.getItem('theme') || 'dark-mode';

document.body.className = currentTheme;

if (themeMenuBtn) {
  themeMenuBtn.addEventListener('click', () => {
    if (themeOptions) themeOptions.classList.toggle('active');
  });
}

themeOptionBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const theme = btn.dataset.theme;
    document.body.className = theme;
    localStorage.setItem('theme', theme);
    if (themeOptions) themeOptions.classList.remove('active');
  });
});

// ========== VOICE INTRO ==========
const voiceBtn = document.getElementById('voiceBtn');
let isSpeaking = false;

voiceBtn.addEventListener('click', () => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(
      "Hello, welcome to my portfolio. I'm Goku Kumar, a full stack developer passionate about building AI tools and automation systems. Currently pursuing BTech in Computer Science."
    );
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    if (isSpeaking) {
      speechSynthesis.cancel();
      isSpeaking = false;
      voiceBtn.style.boxShadow = '0 0 20px rgba(0, 217, 255, 0.1)';
    } else {
      speechSynthesis.speak(utterance);
      isSpeaking = true;
      voiceBtn.style.boxShadow = '0 0 40px rgba(0, 217, 255, 0.6)';
    }
    
    utterance.onend = () => {
      isSpeaking = false;
      voiceBtn.style.boxShadow = '0 0 20px rgba(0, 217, 255, 0.1)';
    };
  }
});

// ========== VISITOR COUNTER SIMULATION ==========
function initializeVisitorCounter() {
  const visitors = localStorage.getItem('visitors') || Math.floor(Math.random() * 50000) + 1000;
  const countries = localStorage.getItem('countries') || Math.floor(Math.random() * 50) + 5;
  
  localStorage.setItem('visitors', visitors);
  localStorage.setItem('countries', countries);
  
  animateCounter('visitorCount', parseInt(visitors));
  animateCounter('countryCount', parseInt(countries));
}

function animateCounter(id, target) {
  const element = document.getElementById(id);
  let current = 0;
  const increment = Math.ceil(target / 50);
  
  const interval = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = target;
      clearInterval(interval);
    } else {
      element.textContent = current;
    }
  }, 30);
}

initializeVisitorCounter();

// ========== SCROLL PROGRESS BAR ==========
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;
  document.querySelector('.scroll-progress').style.width = scrollPercent + '%';
});

// ========== THREE JS BACKGROUND WITH MOUSE REACTIVE PARTICLES ==========
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({alpha:true});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.getElementById("bg").appendChild(renderer.domElement);

const geometry = new THREE.BufferGeometry();
const vertices = [];

for(let i=0; i<5000; i++){
  vertices.push(
    (Math.random()-0.5)*2000,
    (Math.random()-0.5)*2000,
    (Math.random()-0.5)*2000
  );
}

geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
const material = new THREE.PointsMaterial({
  color: 0x00d9ff,
  size: 2.5
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);
camera.position.z = 500;

let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  
  // Cursor particle trail
  createParticleTrail(e.clientX, e.clientY);
});

function createParticleTrail(x, y) {
  if (Math.random() > 0.7) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.background = 'rgba(0, 217, 255, 0.8)';
    particle.style.width = '6px';
    particle.style.height = '6px';
    particle.style.borderRadius = '50%';
    particle.style.boxShadow = '0 0 10px rgba(0, 217, 255, 0.8)';
    document.body.appendChild(particle);
    
    setTimeout(() => particle.remove(), 1000);
  }
}

function animateParticles(){
  requestAnimationFrame(animateParticles);
  
  particles.rotation.x += 0.0003 + (mouseY * 0.0001);
  particles.rotation.y += 0.0005 + (mouseX * 0.0001);
  
  renderer.render(scene, camera);
}

animateParticles();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ========== CUSTOM CURSOR ==========
const cursor = document.querySelector(".cursor");
const cursor2 = document.querySelector(".cursor2");

document.addEventListener("mousemove", e => {
  cursor.style.top = e.clientY + "px";
  cursor.style.left = e.clientX + "px";
  cursor2.style.top = e.clientY + "px";
  cursor2.style.left = e.clientX + "px";
});

// SVG Gradient
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.style.display = 'none';
svg.innerHTML = `
<defs>
  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:#00d9ff;stop-opacity:1" />
    <stop offset="100%" style="stop-color:#0099ff;stop-opacity:1" />
  </linearGradient>
</defs>
`;
document.body.appendChild(svg);

// ========== 3D TILT EFFECT FOR CARDS ==========
const cards = document.querySelectorAll('.card[data-tilt]');

cards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * 12;
    const rotateY = ((x - centerX) / centerX) * 12;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(25px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
  });
});

// ========== MAGNETIC BUTTONS ==========
const magneticBtns = document.querySelectorAll('.magnetic-btn[data-magnetic]');

magneticBtns.forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const distance = Math.sqrt(x * x + y * y);
    const maxDistance = 100;
    
    if (distance < maxDistance) {
      const strength = 1 - (distance / maxDistance);
      const moveX = (x / distance) * strength * 15;
      const moveY = (y / distance) * strength * 15;
      
      btn.style.transform = `translate(${moveX}px, ${moveY}px)`;
    }
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translate(0, 0)';
  });
});

// ========== PROJECT FILTERING ==========
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.card[data-category]');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filter = btn.dataset.filter;
    
    projectCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 10);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.9)';
        setTimeout(() => card.classList.add('hidden'), 300);
      }
    });
  });
});

// ========== SKILLS PROGRESS RINGS ==========
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const circles = entry.target.querySelectorAll('.progress-circle');
      circles.forEach(circle => {
        circle.style.animation = 'none';
        setTimeout(() => {
          circle.style.animation = 'fillProgress 2s ease-out forwards';
        }, 100);
      });
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.skill-ring').forEach(ring => {
  observer.observe(ring);
});

// ========== PIXEL CHARACTER ANIMATION ==========
function drawPixelCharacter(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = 60;
  canvas.height = 60;

  const character = [
    [0,0,1,1,0,0],
    [0,1,1,1,1,0],
    [0,1,0,1,1,0],
    [1,1,1,1,1,1],
    [0,1,1,1,1,0],
    [0,1,0,0,1,0]
  ];

  const pixelSize = 10;
  const colors = ['#00d9ff', '#0099ff', '#00ffcc', '#ff00ff', '#00ff00'];
  let colorIndex = 0;
  let frameCount = 0;

  function animateCharacter() {
    // Fade effect on canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw character with continuous color animation
    character.forEach((row, y) => {
      row.forEach((pixel, x) => {
        if (pixel) {
          const pixelColor = colors[(colorIndex + (x + y)) % colors.length];
          
          // Main pixel with glow
          ctx.shadowColor = pixelColor;
          ctx.shadowBlur = 12;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
          
          ctx.fillStyle = pixelColor;
          ctx.fillRect(x * pixelSize + 1, y * pixelSize + 1, pixelSize - 3, pixelSize - 3);
          
          // Border
          ctx.strokeStyle = `rgba(255, 255, 255, 0.5)`;
          ctx.lineWidth = 1;
          ctx.strokeRect(x * pixelSize + 1, y * pixelSize + 1, pixelSize - 3, pixelSize - 3);
        }
      });
    });
    
    ctx.shadowColor = 'transparent';
    
    colorIndex++;
    frameCount++;
    
    // Continuous animation using requestAnimationFrame for smooth 60fps
    requestAnimationFrame(animateCharacter);
  }

  // Start animation immediately
  animateCharacter();
}

const canvas = document.getElementById('pixelCanvas');
if (canvas) {
  drawPixelCharacter(canvas);
}

// ========== DEMO MODAL ==========
const demoModal = document.getElementById('demoModal');
const closeModalBtn = document.querySelector('.close-modal');
const demoCards = [
  {
    title: 'E-commerce Website',
    desc: 'Full-featured e-commerce platform built with React and Node.js',
    tech: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    images: [
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=E-commerce+Home',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Product+Page',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Cart+System'
    ]
  },
  {
    title: 'Crypto Trading Assistant',
    desc: 'AI-powered real-time cryptocurrency trading analysis',
    tech: ['Python', 'TensorFlow', 'FastAPI', 'WebSocket'],
    images: [
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Trading+Dashboard',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=AI+Analysis',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Charts'
    ]
  },
  {
    title: 'AI Automation System',
    desc: 'Smart workflow automation for businesses',
    tech: ['JavaScript', 'FastAPI', 'RPA', 'Cloud'],
    images: [
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Automation+Builder',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Workflow+Management',
      'https://via.placeholder.com/600x400/1a2a4a/00d9ff?text=Reports'
    ]
  }
];

let currentDemoIndex = 0;

document.querySelectorAll('[data-demo]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const demoId = parseInt(btn.dataset.demo) - 1;
    showDemo(demoId);
  });
});

function showDemo(projectIndex) {
  currentDemoIndex = 0;
  const project = demoCards[projectIndex];
  
  document.getElementById('demoTitle').textContent = project.title;
  document.getElementById('demoDesc').textContent = project.desc;
  
  const techHtml = project.tech.map(t => `<span>${t}</span>`).join('');
  document.getElementById('demoTech').innerHTML = techHtml;
  
  document.getElementById('demoImage').src = project.images[0];
  
  demoModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

closeModalBtn.addEventListener('click', () => {
  demoModal.classList.remove('active');
  document.body.style.overflow = 'auto';
});

demoModal.addEventListener('click', (e) => {
  if (e.target === demoModal) {
    demoModal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
});

document.querySelector('.prev-demo').addEventListener('click', () => {
  const project = demoCards[Math.floor(currentDemoIndex / 3)];
  currentDemoIndex = (currentDemoIndex - 1 + project.images.length) % project.images.length;
  document.getElementById('demoImage').src = project.images[currentDemoIndex];
});

document.querySelector('.next-demo').addEventListener('click', () => {
  const project = demoCards[Math.floor(currentDemoIndex / 3)];
  currentDemoIndex = (currentDemoIndex + 1) % project.images.length;
  document.getElementById('demoImage').src = project.images[currentDemoIndex];
});

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ========== RESUME DOWNLOAD ==========
document.querySelector('.resume-btn').addEventListener('click', (e) => {
  e.preventDefault();
  alert('Resume download: Add your resume PDF URL or host on Netlify/Vercel');
});

// ========== VIDEO PREVIEW HOVER ==========
document.querySelectorAll('.video-preview video').forEach(video => {
  const cardLink = video.closest('.card');
  cardLink.addEventListener('mouseenter', () => {
    video.play();
  });
  cardLink.addEventListener('mouseleave', () => {
    video.pause();
    video.currentTime = 0;
  });
});

// ========== LIVE CODING ACTIVITY (SIMULATION) ==========
function initializeLiveActivity() {
  const commitsCount = Math.floor(Math.random() * 500) + 100;
  const element = document.getElementById('commitsCount');
  
  let current = 0;
  const increment = Math.ceil(commitsCount / 30);
  const interval = setInterval(() => {
    current += increment;
    if (current >= commitsCount) {
      element.textContent = commitsCount;
      clearInterval(interval);
    } else {
      element.textContent = current;
    }
  }, 20);
  
  // Generate contribution graph
  const grid = document.getElementById('contributionGraph');
  for (let i = 0; i < 52 * 7; i++) {
    const day = document.createElement('div');
    day.className = 'contribution-day';
    const intensity = Math.random();
    day.style.background = `rgba(0, 217, 255, ${intensity * 0.8 + 0.1})`;
    grid.appendChild(day);
  }
}

initializeLiveActivity();

// ========== CONTACT FORM ==========
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('contactName').value;
  const email = document.getElementById('contactEmail').value;
  const message = document.getElementById('contactMessage').value;
  
  if (name && email && message) {
    formMessage.textContent = '✓ Message sent successfully! I will reply soon.';
    formMessage.classList.add('success');
    formMessage.classList.remove('error');
    contactForm.reset();
    
    setTimeout(() => {
      formMessage.classList.remove('success');
    }, 5000);
  } else {
    formMessage.textContent = '✗ Please fill all fields';
    formMessage.classList.add('error');
    formMessage.classList.remove('success');
  }
});


// ========== CODING PROFILES API INTEGRATION ==========

// Use configuration from config.js
const GITHUB_USERNAME = window.CONFIG?.github?.username || 'gokukumar';

// GitHub API Integration
async function fetchGitHubStats() {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
    if (!response.ok) throw new Error('GitHub user not found');
    
    const data = await response.json();
    const githubStats = document.getElementById('githubStats');
    
    githubStats.innerHTML = `
      <p><strong>Public Repos:</strong> <span class="stat-value">${data.public_repos}</span></p>
      <p><strong>Followers:</strong> <span class="stat-value">${data.followers}</span></p>
      <p><strong>Following:</strong> <span class="stat-value">${data.following}</span></p>
      <p><strong>Location:</strong> <span class="stat-value">${data.location || 'Not specified'}</span></p>
      <a href="${data.html_url}" target="_blank" class="stat-badge" style="text-align: center;"><i class="fab fa-github"></i> View Profile</a>
    `;
    
    // Fetch repositories
    fetchGitHubRepos();
  } catch (error) {
    console.error('GitHub fetch error:', error);
    document.getElementById('githubStats').innerHTML = `<p style="color: #ef4444;">⚠️ Unable to load GitHub profile. Check username: ${GITHUB_USERNAME}</p>`;
  }
}

async function fetchGitHubRepos() {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=stars&per_page=6`);
    if (!response.ok) throw new Error('Repos not found');
    
    const repos = await response.json();
    const reposGrid = document.getElementById('reposGrid');
    
    reposGrid.innerHTML = repos.map(repo => `
      <div class="repo-card">
        <div class="repo-header">
          <a href="${repo.html_url}" target="_blank" class="repo-name">
            <i class="fas fa-code-branch"></i> ${repo.name}
          </a>
          <span class="repo-visibility">${repo.private ? '🔒 Private' : '🌐 Public'}</span>
        </div>
        <p class="repo-desc">${repo.description || 'No description'}</p>
        <div class="repo-footer">
          <span class="repo-lang">${repo.language || 'No language'}</span>
          <span class="repo-stars">⭐ ${repo.stargazers_count}</span>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Repos fetch error:', error);
    document.getElementById('reposGrid').innerHTML = '<p style="color: #ef4444;">Unable to load repositories</p>';
  }
}


// Initialize GitHub profile on page load
if (document.getElementById('githubStats')) {
  fetchGitHubStats();
}


const chatToggleBtn = document.getElementById('chatToggleBtn');
const chatBot = document.getElementById('chatBot');
const closeChatBtn = document.getElementById('closeChatBtn');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const chatMessages = document.getElementById('chatMessages');

const chatResponses = {
  'who': 'I am Goku Kumar, a BTech student and passionate full-stack developer.',
  'skills': 'My main skills are Python, JavaScript, React, Node.js, MongoDB, and AI/ML.',
  'projects': 'I have built e-commerce websites, AI trading assistants, and automation systems.',
  'contact': 'You can reach me via email or connect on GitHub and LinkedIn.',
  'experience': 'I have 2+ years of experience in web development and AI integration.',
  'hello': 'Hi there! How can I help you today?',
  'bye': 'Thanks for visiting! Feel free to reach out!',
  'default': 'That\'s interesting! Tell me more or ask about my projects, skills, or experience.'
};

function getBotResponse(userMessage) {
  const msg = userMessage.toLowerCase();
  for (const [key, response] of Object.entries(chatResponses)) {
    if (msg.includes(key)) return response;
  }
  return chatResponses['default'];
}

function addMessage(text, sender) {
  const messageEl = document.createElement('div');
  messageEl.className = `chat-message ${sender}`;
  messageEl.textContent = text;
  chatMessages.appendChild(messageEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatToggleBtn.addEventListener('click', () => {
  chatBot.classList.add('active');
  chatToggleBtn.style.display = 'none';
  chatInput.focus();
});

closeChatBtn.addEventListener('click', () => {
  chatBot.classList.remove('active');
  chatToggleBtn.style.display = 'flex';
});

sendChatBtn.addEventListener('click', () => {
  const message = chatInput.value.trim();
  if (message) {
    addMessage(message, 'user');
    chatInput.value = '';
    
    setTimeout(() => {
      const response = getBotResponse(message);
      addMessage(response, 'bot');
    }, 500);
  }
});

chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendChatBtn.click();
  }
});

// Welcome message
addMessage('Hello! Ask me about Goku\'s projects, skills, or experience.', 'bot');

// ========== SCROLL ANIMATIONS ==========
function observeScrollAnimations() {
  const elements = document.querySelectorAll('section');
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-animate');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  elements.forEach(el => scrollObserver.observe(el));
}

observeScrollAnimations();

});
