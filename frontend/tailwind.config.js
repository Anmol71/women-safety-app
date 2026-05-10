/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        safety: {
          red: '#DC2626',
          'red-dark': '#B91C1C',
          pink: '#EC4899',
          purple: '#7C3AED',
        },
      },
    },
  },
  plugins: [],
};

