/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // Enable dark mode with class strategy
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Accent Color (same for light and dark mode)
        accent: {
          DEFAULT: '#357ABD',
          hover: '#2868A8',
        },
        // Light Mode Colors
        light: {
          bg: '#FFFFFF',           // Background
          container: '#F5F5F5',    // Container
          text: '#212121',         // Text and Icons
          border: '#E0E0E0',       // Borders
          'border-light': '#F0F0F0', // Lighter borders
        },
        // Dark Mode Colors
        dark: {
          bg: '#121212',           // Background
          container: '#282828',    // Container
          text: '#EEEEEE',         // Text and Icons
          border: '#3A3A3A',       // Borders
          'border-light': '#303030', // Lighter borders
        },
      },
      transitionProperty: {
        'colors': 'background-color, border-color, color, fill, stroke',
      },
      transitionDuration: {
        '300': '300ms',
      },
    },
  },
  plugins: [],
}

