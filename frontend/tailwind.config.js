/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pos: {
          primary: '#FF6D00',
          'primary-hover': '#E66000',
          'primary-light': '#FFF0E5',
          sidebar: '#202938',
          bg: '#F8F9FA',
          card: '#FFFFFF',
          text: '#1B1C1E',
          'text-secondary': '#667085',
          border: '#E9EDF2',
          success: '#28C76F',
          danger: '#EA5455',
          warning: '#FF9F43',
          info: '#00CFE8',
        },
        brand: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },
        royal: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e5e7eb',
          800: '#1f2937',
          900: '#111827',
          950: '#030712',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
