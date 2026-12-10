/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        app: {
          bg: "#0B1120",
          sidebar: "#111827",
          card: "#1F2937",
          border: "#374151",
        },
        brand: {
          blue: "#2563EB",
          green: "#16A34A",
          red: "#DC2626",
          yellow: "#D97706",
          muted: "#9CA3AF",
        },
      },
    },
  },
  plugins: [],
};
