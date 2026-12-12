/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0878C9', dark: '#065FA0', 50: '#EAF5FF', 100: '#D3E9FB', 600: '#0669AF' },
        navy: { DEFAULT: '#073763', 800: '#0a4880', 900: '#052847' },
        surface: '#F4F6F9',
      },
      fontFamily: {
        display: ['Montserrat', 'system-ui', 'sans-serif'],
        sans: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { card: '0 1px 2px rgba(7,55,99,.06), 0 6px 20px -8px rgba(7,55,99,.12)' },
    },
  },
  plugins: [],
}
