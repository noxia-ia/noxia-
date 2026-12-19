"use client";
import { useEffect } from "react";

type BrandTheme = "lavender" | "mint" | "sky";
export function ThemeSync({ theme, hasPref = true, brandTheme = "lavender", darkMode = false }: { theme: "dark" | "light" | "system"; hasPref?: boolean; brandTheme?: BrandTheme; darkMode?: boolean }) {
  useEffect(() => {
    const root = document.documentElement;
    let savedTheme = "";
    let savedDark = "";
    try { savedTheme = localStorage.getItem("gladys-theme") ?? ""; savedDark = localStorage.getItem("gladys-dark-mode") ?? ""; } catch { /* stockage indisponible */ }
    const selected = (hasPref ? brandTheme : (["lavender","mint","sky"].includes(savedTheme) ? savedTheme : brandTheme)) as BrandTheme;
    const dark = hasPref ? darkMode : (savedDark === "true" ? true : savedDark === "false" ? false : darkMode);
    root.classList.remove("gladys-theme-dark","gladys-theme-light","gladys-theme-lavender","gladys-theme-mint","gladys-theme-sky");
    root.classList.add(`gladys-theme-${selected}`, dark ? "gladys-theme-dark" : "gladys-theme-light");
    root.dataset.gladysTheme = selected;
    root.dataset.gladysDark = dark ? "true" : "false";
    try { localStorage.setItem("gladys-theme", selected); localStorage.setItem("gladys-dark-mode", String(dark)); } catch { /* stockage indisponible */ }
  }, [theme, hasPref, brandTheme, darkMode]);
  return null;
}
