import type { Config } from "tailwindcss";

export default {
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EDF2EE",
        note: "#FBFDFB",
        ink: "#0C2B22",
        engrave: "#0B6B4F",
        muted: "#4A6058",
        line: "#C5D3CB",
        serial: "#B4233F",
      },
      fontFamily: {
        display: ["var(--font-display)", "Didot", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
