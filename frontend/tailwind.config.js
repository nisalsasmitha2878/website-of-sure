/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        anton: ['Anton', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        space: ['Space Grotesk', 'sans-serif']
      },
      colors: {
        brand: '#FF5E0F',
        brandDark: '#E24E00',
        ink: '#0F0F0F',
        paper: '#FCFCFA'
      }
    }
  },
  plugins: []
};
