/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './resources/views/**/*.blade.php',
    './resources/js/**/*.tsx',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#004694',
        secondary: '#288ad6',
        accent: '#e30019',
        highlight: '#faba00',
      }
    },
  },
  plugins: [],
};
