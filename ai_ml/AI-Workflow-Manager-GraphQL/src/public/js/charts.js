export const initializeCharts = (ctx) => {
  const gradientFill = ctx.createLinearGradient(0, 0, 0, 400);
  gradientFill.addColorStop(0, 'rgba(79, 70, 229, 0.2)');
  gradientFill.addColorStop(1, 'rgba(79, 70, 229, 0)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [{
        label: 'Model Usage',
        data: [65, 59, 80, 81, 56, 55],
        borderColor: 'rgb(79, 70, 229)',
        backgroundColor: gradientFill,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            display: false
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  });
};
