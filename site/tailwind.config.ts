import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0B0D12",
        deep: "#07080C",
        surface: {
          DEFAULT: "#12151C",
          2: "#171B24",
          3: "#1E232E",
        },
        line: {
          DEFAULT: "#262B36",
          strong: "#3A4152",
          ui: "#6B7484",
        },
        text: {
          DEFAULT: "#F2F4F8",
          soft: "#A7AFBF",
          muted: "#8A93A6",
          faint: "#5C6474",
        },
        inverse: "#0B0D12",
        danger: "#F87171",
        focus: "#C7D2FE",
        humanas: "#8B5CF6",
        exatas: "#0EA5E9",
        naturezas: "#10B981",
        outros: "#F59E0B",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "Times New Roman", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      fontSize: {
        display: [
          "clamp(2.5rem, 1.55rem + 3.8vw, 4rem)",
          { lineHeight: "1.04", letterSpacing: "-0.03em", fontWeight: "600" },
        ],
        h2: [
          "clamp(1.5rem, 1.2rem + 1.2vw, 2rem)",
          { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        h3: ["1.125rem", { lineHeight: "1.35", letterSpacing: "-0.01em", fontWeight: "600" }],
        lead: ["1.0625rem", { lineHeight: "1.65" }],
        body: ["0.9375rem", { lineHeight: "1.6" }],
        sm: ["0.8125rem", { lineHeight: "1.5", letterSpacing: "0.005em" }],
        label: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.08em", fontWeight: "600" }],
        xs: ["0.75rem", { lineHeight: "1.4", fontWeight: "500" }],
      },
      borderRadius: {
        xs: "6px",
        sm: "10px",
        md: "12px",
        lg: "14px",
        xl: "20px",
        "2xl": "28px",
      },
      boxShadow: {
        hair: "inset 0 1px 0 rgba(255,255,255,0.04)",
        card: "inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 12px -6px rgba(0,0,0,0.55), 0 16px 32px -24px rgba(0,0,0,0.75)",
        lift: "inset 0 1px 0 rgba(255,255,255,0.06), 0 20px 44px -22px rgba(0,0,0,0.85)",
        glow: "0 0 0 1px color-mix(in srgb, var(--accent) 26%, transparent), 0 18px 44px -18px var(--accent-glow)",
        focus: "0 0 0 2px var(--bg), 0 0 0 4px var(--focus)",
        press: "inset 0 2px 6px rgba(0,0,0,0.45)",
      },
      transitionDuration: {
        fast: "120ms",
        base: "180ms",
        slow: "240ms",
        enter: "320ms",
        hero: "560ms",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.2,0,0,1)",
        "out-expo": "cubic-bezier(0.16,1,0.3,1)",
        "in-out-soft": "cubic-bezier(0.65,0,0.35,1)",
        snap: "cubic-bezier(0.34,1.56,0.64,1)",
      },
      maxWidth: {
        container: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
