import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mystic: {
          950: "#0b0812",
          900: "#120d1e",
          850: "#181129",
          800: "#1f1735",
          700: "#2b2047",
          600: "#3d2e63",
          500: "#5b4a8a",
          400: "#8a76bf",
          300: "#b3a3dd",
          200: "#d5cbee",
          100: "#ece6f8"
        },
        gold: {
          500: "#c9a24b",
          400: "#dcb861",
          300: "#ecd28f"
        },
        moon: "#e8e3f5"
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        body: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 24px rgba(138, 118, 191, 0.25)",
        goldglow: "0 0 18px rgba(201, 162, 75, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
