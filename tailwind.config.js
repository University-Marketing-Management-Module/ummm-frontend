/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#7a1230", dark: "#5c0d24", light: "#f8eef1" },
      },
    },
  },
  plugins: [],
};
