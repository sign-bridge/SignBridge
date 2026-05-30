import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: "#1c1917",
          slate: "#44403c",
          muted: "#78716c",
          paper: "#fafaf9",
          cream: "#f5f5f4",
          border: "#e7e5e4",
          teal: "#0d9488",
          "teal-light": "#ccfbf1",
          amber: "#b45309",
          "amber-light": "#fef3c7",
          surface: "#ffffff",
          dark: "#1c1917",
          darker: "#0c0a09",
          card: "#ffffff",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        mono: ["ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(28, 25, 23, 0.08)",
        card: "0 1px 3px rgba(28, 25, 23, 0.06), 0 8px 24px -8px rgba(28, 25, 23, 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
