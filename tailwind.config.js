/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1F2933",
        subtle: "#5A6672",
        surface: "#F5F7FA",
        card: "#FFFFFF",
        border: "#E3E8ED",
        primary: {
          DEFAULT: "#1E3A5F",
          light: "#2C5282",
          dark: "#122842",
        },
        verified: "#2E9E6D",
        pending: "#E8A33D",
        barrier: "#D6564C",
      },
      fontFamily: {
        display: ["Lexend", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
