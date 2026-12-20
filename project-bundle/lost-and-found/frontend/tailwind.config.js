/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F2942',
          dark: '#091A2B'
        },
        sky: {
          DEFAULT: '#38BDF8',
          soft: '#E0F2FE',
          deep: '#0369A1'
        },
        paper: '#F4F7FB',
        ink: '#0F172A',
        muted: '#64748B'
      },
      fontFamily: {
        display: ['Poppins', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)'
      }
    }
  },
  plugins: []
};