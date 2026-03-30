/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8"
        }
      }
    }
  },
  plugins: []
};

