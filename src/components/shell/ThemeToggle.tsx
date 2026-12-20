"use client";
import { useEffect, useState } from "react";
type GladysTheme = "peach" | "violet" | "cyan";
const THEMES: { id: GladysTheme; label: string }[] = [
  { id: "peach", label: "Pêche" }, { id: "violet", label: "Violet" }, { id: "cyan", label: "Cyan" },
];
export function ThemeToggle({ className = "" }: { persist?: boolean; className?: string }) {
  const [theme, setTheme] = useState<GladysTheme>("violet");
  function apply(value: GladysTheme) {
    const root = document.documentElement;
    root.classList.remove("gladys-theme-dark", "gladys-theme-light", "gladys-theme-peach", "gladys-theme-violet", "gladys-theme-cyan", "gladys-theme-lavender", "gladys-theme-mint", "gladys-theme-sky");
    root.classList.add("gladys-theme-light", "gladys-theme-" + value);
    root.dataset.gladysTheme = value;
    try { localStorage.setItem("gladys-theme", value); } catch { /* stockage indisponible */ }
    setTheme(value);
  }
  useEffect(() => {
    let stored = "";
    try { stored = localStorage.getItem("gladys-theme") ?? ""; } catch { /* stockage indisponible */ }
    const initial = THEMES.some(item => item.id === stored) ? stored as GladysTheme : "violet";
    apply(initial);
  }, []);
  return (
    <label className={"gladys-theme-select-wrap " + className}>
      <span className="sr-only">Thème GLADYS</span>
      <select value={theme} onChange={event => apply(event.target.value as GladysTheme)} className="gladys-theme-select" aria-label="Choisir le thème GLADYS">
        {THEMES.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
  );
}
