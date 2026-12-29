/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F47B20',
          gold: '#FFC247',
          cream: '#FFF8ED',
          brown: '#35251C',
          red: '#A83224',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', 'sans-serif'],
      },
      boxShadow: {
        warm: '0 10px 30px -10px rgba(53, 37, 28, 0.14)',
        glow: '0 12px 28px -8px rgba(244, 123, 32, 0.35)',
      },
    },
  },
  plugins: [],
};
