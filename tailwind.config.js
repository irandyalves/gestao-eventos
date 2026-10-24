/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        institutional: {
          50: '#f0f5fa',
          100: '#e1ecf5',
          500: '#1e3a8a', // Azul Marinho / Institucional
          600: '#172554',
          700: '#0f172a',
          gold: '#d97706', // Dourado Cerimonial
        }
      }
    },
  },
  plugins: [],
}
