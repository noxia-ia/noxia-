"use client";
import { useEffect } from "react";

const GLADYS_THEMES = ["lavender", "mint", "sky"] as const;

// La préférence serveur conserve le mode clair/sombre historique ; le choix précis
// parmi les trois thèmes GLADYS reste local à l'appareil.
export function ThemeSync({ theme, hasPref = true }: { theme: "dark" | "light" | "system"; hasPref?: boolean }) {
  useEffect(() => {
    const root = document.documentElement;
    let stored = "";
    try { stored = localStorage.getItem("gladys-theme") ?? ""; } catch { /* stockage indisponible */ }
    const savedGladysTheme = GLADYS_THEMES.includes(stored as typeof GLADYS_THEMES[number]) ? stored : "";
    const apply = () => {
      const light = savedGladysTheme ? true : theme === "light" || (theme === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
      root.classList.toggle("gladys-theme-light", light);
      if (!savedGladysTheme) {
        root.classList.remove("gladys-theme-lavender", "gladys-theme-mint", "gladys-theme-sky");
        try { localStorage.setItem("gladys-theme", light ? "light" : "dark"); } catch { /* stockage indisponible */ }
      }
    };
    if (!hasPref && !savedGladysTheme) return;
    apply();
    if (savedGladysTheme || theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    media.addEventListener?.("change", apply);
    return () => media.removeEventListener?.("change", apply);
  }, [theme, hasPref]);
  return null;
}
