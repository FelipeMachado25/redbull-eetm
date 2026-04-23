import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0A0A0F",
          card: "#0F1117",
          hover: "#151820",
        },
        blue: {
          primary: "#0047AB",
          light: "#1E90FF",
          glow: "#1E90FF33",
        },
        silver: {
          DEFAULT: "#C0C0C0",
          dim: "#888898",
        },
        success: "#00AA44",
        warning: "#E8A838",
        neutral: "#555566",
      },
      boxShadow: {
        blue: "0 0 24px rgba(0, 71, 171, 0.3)",
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;


