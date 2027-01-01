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
        night: {
          DEFAULT: "#0b0c0f",
          elevated: "#11141a",
          card: "#171b22",
        },
        accent: {
          DEFAULT: "#e4e4e7",
          muted: "#a1a1aa",
          dim: "#52525b",
          secondary: "#a1a1aa",
        },
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "12px",
        xl: "12px",
        "2xl": "12px",
        "3xl": "12px",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
