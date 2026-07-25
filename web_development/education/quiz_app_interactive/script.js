// Grab all the important elements
const landingPage = document.getElementById('landing-page');
const homePage = document.getElementById('home-page');
const quizPage = document.getElementById('quiz-page');
const loginButton = document.getElementById('login-btn');
const signupButton = document.getElementById('signup-btn');
const categoryButtons = document.querySelectorAll('.category-btn');

// Show the landing page on load
window.onload = () => {
  landingPage.classList.add('active');
};

// Handle login and signup actions
loginButton.addEventListener('click', () => {
  landingPage.classList.remove('active');
  homePage.classList.add('active');
});

signupButton.addEventListener('click', () => {
  landingPage.classList.remove('active');
  homePage.classList.add('active');
});

// Start quiz when a category is selected
categoryButtons.forEach(button => {
  button.addEventListener('click', (e) => {
    const category = e.target.dataset.category;
    homePage.classList.remove('active');
    quizPage.classList.add('active');
    document.getElementById('quiz-title').innerText = `${category} Quiz`; // Update the quiz title
    // Load quiz questions for the selected category (you can expand this)
  });
});
