import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        panel: "#121821",
        panelAlt: "#18212e",
        ink: "#d4deea",
        accent: "#59e6a7",
        warning: "#ffbc42",
        danger: "#ff5d73",
        ocean: "#4ba3ff",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(89,230,167,0.15), 0 18px 48px rgba(0,0,0,0.24)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
} satisfies Config;

