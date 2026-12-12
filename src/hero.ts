import { heroui } from "@heroui/react";

// HeroUI (selects, tooltips, popovers, tables) themed to the QBTC journey
// palette shared with qbtc.net. Keep in step with the tokens in index.css.
export default heroui({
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
    light: {
      colors: {
        background: "#FFFFFF",
        foreground: "#000000",
        divider: "rgba(0, 0, 0, 0.1)",
        focus: "#FFA533",
        overlay: "#000000",
        content1: { DEFAULT: "#FFFFFF", foreground: "#000000" },
        content2: { DEFAULT: "#F2F2F2", foreground: "#000000" },
        content3: { DEFAULT: "#E6E6E6", foreground: "#000000" },
        content4: { DEFAULT: "#D9D9D9", foreground: "#000000" },
        default: {
          50: "#FFFFFF",
          100: "#F2F2F2",
          200: "#E6E6E6",
          300: "#D9D9D9",
          400: "#BFBFBF",
          500: "#5F5F5F",
          600: "#5F5F5F",
          700: "#000000",
          800: "#000000",
          900: "#000000",
          DEFAULT: "#E6E6E6",
          foreground: "#000000",
        },
        primary: { DEFAULT: "#FFA533", foreground: "#000000" },
        warning: { DEFAULT: "#FFA533", foreground: "#000000" },
      },
    },
  },
});
