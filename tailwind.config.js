/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#16423C', // Your new dark green
        'brand-bg': '#F0F4F8',      // Your new light background
      }
    },
  },
  plugins: [],
}

