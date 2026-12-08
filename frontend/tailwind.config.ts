import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "obsidian-black": "#0A0A0A",
        "matte-charcoal": "#141416",
        "elevated-charcoal": "#1B1B1D",
        "charcoal-border": "#303032",
        "champagne-gold": "#C5A059",
        "on-champagne-gold": "#0A0A0A",
        "warm-amber-glow": "#E5C17B",
        "gold-muted": "#412D00",
        "gold-tint": "#261900",
        "crisp-white": "#F5F5F7",
        "silver-gray": "#8E8E93",
        success: "#4ADE80",
        "on-success": "#0A0A0A",
        error: "#FF5449",
        "on-error": "#0A0A0A",
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "4px",
        md: "4px",
        lg: "4px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-md": "48px",
        "section-lg": "80px",
        "page-margin": "64px",
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "Cinzel", "serif"],
        headline: ["var(--font-cinzel)", "Cinzel", "serif"],
        title: ["var(--font-plus-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        body: ["var(--font-plus-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        label: ["var(--font-plus-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        mono: ["var(--font-source-code)", "Source Code Pro", "monospace"],
      },
      fontSize: {
        "display-xl": [
          "64px",
          { lineHeight: "72px", letterSpacing: "3.2px", fontWeight: "600" },
        ],
        "display-xl-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "1.6px", fontWeight: "600" },
        ],
        "display-lg": [
          "44px",
          { lineHeight: "52px", letterSpacing: "2.2px", fontWeight: "600" },
        ],
        "display-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "1.4px", fontWeight: "600" },
        ],
        "headline-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "1.6px", fontWeight: "500" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "32px", letterSpacing: "1.2px", fontWeight: "500" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "13px",
          { lineHeight: "18px", letterSpacing: "1.4px", fontWeight: "600" },
        ],
        "label-sm": [
          "11px",
          { lineHeight: "16px", letterSpacing: "1.6px", fontWeight: "600" },
        ],
        "mono-md": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0.4px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "250ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
      boxShadow: {
        "gold-glow": "0 0 24px -4px rgba(197, 160, 89, 0.25)",
        "gold-glow-lg": "0 0 40px -4px rgba(197, 160, 89, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
