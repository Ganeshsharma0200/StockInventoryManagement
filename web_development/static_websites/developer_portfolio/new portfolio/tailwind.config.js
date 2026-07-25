/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#08090f',
        panel: '#10131d',
        line: 'rgba(255,255,255,0.12)',
        frost: 'rgba(255,255,255,0.08)',
        electric: '#5de1ff',
        iris: '#7c6cff',
        ember: '#ff5f8f',
        gold: '#f8d36b',
      },
      boxShadow: {
        glow: '0 0 34px rgba(93, 225, 255, 0.18)',
        gold: '0 0 28px rgba(248, 211, 107, 0.18)',
      },
    },
  },
  plugins: [],
}
