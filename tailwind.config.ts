import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#09090B",
        panel: "#111114",
        surface: "#18181D",
        ink: "#F4F4F5",
        muted: "#A1A1AA",
        accent: "#38BDF8",
        emerald: "#34D399",
        amber: "#FBBF24",
        line: "#27272A",
      },
    },
  },
  plugins: [],
};

export default config;