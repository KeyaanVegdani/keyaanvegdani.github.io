"use client";

import { useEffect } from "react";

/**
 * For now, the night look (Figma 444-17213) sits behind the "f" key: each
 * press switches data-theme="night" on <html> on or off (the night variant
 * in globals.css). Ignored while typing in a field or with a modifier held.
 */
export function ThemeKey() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      const root = document.documentElement;
      if (root.dataset.theme === "night") delete root.dataset.theme;
      else root.dataset.theme = "night";
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
