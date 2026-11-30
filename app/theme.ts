// Theme and light/dark mode for the app. The choice is saved and applied to <html> before first
// paint by the inline script in app/index.html, so the page never flashes the wrong theme.
import { useEffect, useState } from "react";
import catalog from "../catalog.json";

export type Mode = "light" | "dark";

export const THEMES = catalog.themes.map((t) => ({ id: t.id, name: t.name, useFor: t.useFor }));
export const DEFAULT_THEME = "corgi";

// v2 keys: the white minimal restyle ignores older saved appearance choices.
const THEME_KEY = "delay-repay-theme.v2";
const MODE_KEY = "delay-repay-mode.v2";

function read(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function initialMode(): Mode {
  const saved = read(MODE_KEY, "");
  if (saved === "light" || saved === "dark") return saved;
  return "light";
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = read(THEME_KEY, DEFAULT_THEME);
    return THEMES.some((t) => t.id === saved) ? saved : DEFAULT_THEME;
  });
  const [mode, setMode] = useState<Mode>(initialMode);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      /* private mode */
    }
  }, [mode]);

  return { theme, setTheme, mode, setMode };
}
