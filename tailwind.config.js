/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Hanken Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Fraunces", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        ink: {
          50: "#f7f6f3",
          100: "#eeece6",
          200: "#d9d5c8",
          300: "#bbb5a3",
          400: "#8a8474",
          500: "#5c5747",
          600: "#3f3b30",
          700: "#2a2820",
          800: "#1a1813",
          900: "#0f0e0a",
        },
        accent: {
          DEFAULT: "#3f3b30",
          soft: "#eeece6",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,14,10,0.04), 0 1px 1px rgba(15,14,10,0.03)",
      },
    },
  },
  plugins: [],
};
