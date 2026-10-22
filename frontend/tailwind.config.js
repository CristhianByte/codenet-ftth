/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        marina: {
          cream: '#FFF1E7',
          sky: '#B5D2E6',
          blue: '#326080',
          brown: '#805232',
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
        },
        orange: {
          brand: '#f58a3a',
          light: '#ffb066',
        },
      },
    },
  },
  plugins: [],
};
