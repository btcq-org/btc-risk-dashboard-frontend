import { heroui } from "@heroui/react";

// HeroUI (selects, tooltips, popovers, tables) themed to the qbtc.net journey
// palette. Keep in step with the tokens in index.css.
export default heroui({
  defaultTheme: "dark",
  layout: {
    radius: { small: "8px", medium: "12px", large: "16px" },
    borderWidth: { small: "1px", medium: "1px", large: "1px" },
  },
  themes: {
    dark: {
      colors: {
        background: "#000000",
        foreground: "#FFFFFF",
        divider: "rgba(255, 255, 255, 0.1)",
        focus: "#FFA533",
        overlay: "#000000",
        content1: { DEFAULT: "#181818", foreground: "#FFFFFF" },
        content2: { DEFAULT: "#1F1F1F", foreground: "#FFFFFF" },
        content3: { DEFAULT: "#272727", foreground: "#FFFFFF" },
        content4: { DEFAULT: "#313131", foreground: "#FFFFFF" },
        default: {
          50: "#000000",
          100: "#181818",
          200: "#1F1F1F",
          300: "#272727",
          400: "#313131",
          500: "#9B9B9B",
          600: "#9B9B9B",
          700: "#FFFFFF",
          800: "#FFFFFF",
          900: "#FFFFFF",
          DEFAULT: "#272727",
          foreground: "#FFFFFF",
        },
        primary: { DEFAULT: "#FFA533", foreground: "#000000" },
        warning: { DEFAULT: "#FFA533", foreground: "#000000" },
      },
    },
  },
});
