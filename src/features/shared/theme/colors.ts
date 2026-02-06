// src/theme/colors.ts

export type ThemeName = "dark" | "light";

export type Colors = {
  primaryTxt: string;
  secondaryTxt: string;
  bg: string;
  text: string;
  textMuted: string;
  card: string;
  border: string;
  primaryBtnBg: string;
  primaryBtnText: string;
  secondaryBtnBg: string;
  secondaryBtnText: string;
  danger: string;
};

export const THEMES: Record<ThemeName, Colors> = {
  dark: {
    primaryTxt: "#F4F4F7",
    secondaryTxt: "#A6A6A6",
    bg: "#0B0B0B",
    text: "#FFFFFF",
    textMuted: "rgba(255,255,255,0.65)",
    card: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.12)",
    primaryBtnBg: "rgba(255,255,255,0.95)",
    primaryBtnText: "#0B0B0B",
    secondaryBtnBg: "rgba(30,30,30,0.75)",
    secondaryBtnText: "#FFFFFF",
    danger: "#FF4D4D",
  },

  light: {
    primaryTxt: "#F4F4F7",
    secondaryTxt: "#A6A6A6",
    bg: "#FFFFFF",
    text: "#0B0B0B",
    textMuted: "rgba(0,0,0,0.55)",
    card: "rgba(0,0,0,0.05)",
    border: "rgba(0,0,0,0.12)",
    primaryBtnBg: "#0B0B0B",
    primaryBtnText: "#FFFFFF",
    secondaryBtnBg: "rgba(0,0,0,0.06)",
    secondaryBtnText: "#0B0B0B",
    danger: "#D10000",
  },
};
