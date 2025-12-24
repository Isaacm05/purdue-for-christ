/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gold': '#CEB888',
        'purdue-gold': '#CEB888',
      },
      fontFamily: {
        'heading': ['"Inter Tight"', 'sans-serif'],
        'body': ['Satoshi', 'sans-serif'],
        'sans': ['"Inter Tight"', 'sans-serif'],
        'serif': ['Satoshi', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
