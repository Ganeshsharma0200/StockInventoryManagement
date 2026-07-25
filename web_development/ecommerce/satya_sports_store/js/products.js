/* ============================================
   SABHYATA SPORTS — Products Page Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initFilterTabs();
});

function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  const items = document.querySelectorAll('.product-item');

  if (tabs.length === 0 || items.length === 0) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.getAttribute('data-filter');

      // Filter items with animation
      items.forEach((item, index) => {
        if (filter === 'all' || item.getAttribute('data-category') === filter) {
          item.style.display = '';
          item.style.animation = `fadeInUp 0.5s ease ${index * 0.05}s both`;
        } else {
          item.style.display = 'none';
          item.style.animation = '';
        }
      });
    });
  });
}
