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
        'brand-dark': '#0F2F2B', // brand-primary, one step darker for hover
        'brand-soft': '#E1EDEA', // brand-primary tint for selected and informational surfaces
        'brand-bg': '#F0F4F8',      // Your new light background
      }
    },
  },
  plugins: [],
}
