import { heroui } from "@heroui/react";

// HeroUI (selects, tooltips, popovers, tables) themed to the QBTC Risk
// Explorer palette. Keep in step with the tokens in index.css.
export default heroui({
  defaultTheme: "light",
  layout: {
    radius: { small: "6px", medium: "8px", large: "12px" },
    borderWidth: { small: "1px", medium: "1px", large: "1px" },
  },
  themes: {
    light: {
      colors: {
        background: "#F7F7F8",
        foreground: "#1A1A1A",
        divider: "#EEEFF1",
        focus: "#FFA533",
        content1: { DEFAULT: "#FFFFFF", foreground: "#1A1A1A" },
        content2: { DEFAULT: "#F1F2F4", foreground: "#1A1A1A" },
        content3: { DEFAULT: "#E7E8EA", foreground: "#1A1A1A" },
        content4: { DEFAULT: "#DCDEE2", foreground: "#1A1A1A" },
        default: {
          50: "#FAFAFA",
          100: "#F1F2F4",
          200: "#E7E8EA",
          300: "#DCDEE2",
          400: "#C4C7CC",
          500: "#8A8F98",
          600: "#5F6368",
          700: "#3C4043",
          800: "#1A1A1A",
          900: "#111214",
          DEFAULT: "#E7E8EA",
          foreground: "#1A1A1A",
        },
        primary: { DEFAULT: "#FFA533", foreground: "#000000" },
        warning: { DEFAULT: "#FFA533", foreground: "#000000" },
      },
    },
  },
});
