/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          950: '#101214',
          900: '#191c20',
          800: '#2a2f36',
          700: '#424951',
          600: '#59616b',
          500: '#939ba5',
          400: '#aab2bc',
          300: '#c4cbd2',
          200: '#e5e9ed',
          100: '#f5f6f7',
        },
      },
    },
  },
  plugins: [],
};
