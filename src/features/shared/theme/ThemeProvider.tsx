// src/theme/ThemeProvider.tsx
import React, { createContext, useContext, useMemo, useState } from "react";
import { Colors, THEMES, ThemeName } from "./colors";

type ThemeContextValue = {
  themeName: ThemeName;
  colors: Colors;
  setThemeName: (t: ThemeName) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>("dark");

  const colors = useMemo(() => THEMES[themeName], [themeName]);

  const value: ThemeContextValue = {
    themeName,
    colors,
    setThemeName,
    toggleTheme: () => setThemeName((p) => (p === "dark" ? "light" : "dark")),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
