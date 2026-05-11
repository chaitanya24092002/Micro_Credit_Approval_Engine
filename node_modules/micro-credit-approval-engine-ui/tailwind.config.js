/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef8ff',
          100: '#d9efff',
          200: '#bce2ff',
          300: '#8ecdff',
          400: '#59b0ff',
          500: '#3391ff',
          600: '#1a71f5',
          700: '#145ae1',
          800: '#1749b6',
          900: '#19408f',
        },
        slate: {
          850: '#172033',
          950: '#0b1020',
        },
      },
      boxShadow: {
        card: '0 10px 40px -15px rgba(15, 23, 42, 0.35)',
      },
    },
  },
  plugins: [],
};
