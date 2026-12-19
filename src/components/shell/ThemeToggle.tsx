"use client";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { setThemeAction } from "@/app/dashboard/theme-actions";

type GladysTheme = "lavender" | "mint" | "sky";
const THEMES: { id: GladysTheme; label: string }[] = [
  { id: "lavender", label: "Lavande" },
  { id: "mint", label: "Menthe" },
  { id: "sky", label: "Ciel" },
];

export function ThemeToggle({ persist = false, className = "" }: { persist?: boolean; className?: string }) {
  const [theme, setTheme] = useState<GladysTheme>("lavender");
  const [, start] = useTransition();

  useEffect(() => {
    const root = document.documentElement;
    const apply = (value: GladysTheme) => {
      root.classList.remove("gladys-theme-dark", "gladys-theme-light", "gladys-theme-lavender", "gladys-theme-mint", "gladys-theme-sky");
      root.classList.add("gladys-theme-light", `gladys-theme-${value}`);
      setTheme(value);
    };
    const stored = localStorage.getItem("gladys-theme");
    const initial = THEMES.some(item => item.id === stored) ? stored as GladysTheme : "lavender";
    apply(initial);
    const obs = new MutationObserver(() => {
      const active = THEMES.find(item => root.classList.contains(`gladys-theme-${item.id}`));
      if (active) setTheme(active.id);
    });
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  function cycleTheme() {
    const next = THEMES[(THEMES.findIndex(item => item.id === theme) + 1) % THEMES.length];
    const root = document.documentElement;
    root.classList.remove("gladys-theme-dark", "gladys-theme-light", "gladys-theme-lavender", "gladys-theme-mint", "gladys-theme-sky");
    root.classList.add("gladys-theme-light", `gladys-theme-${next.id}`);
    try { localStorage.setItem("gladys-theme", next.id); } catch { /* stockage indisponible */ }
    setTheme(next.id);
    if (persist) start(() => { void setThemeAction("light"); });
  }

  const active = THEMES.find(item => item.id === theme)!;
  return (
    <button type="button" onClick={cycleTheme} className={`nx-icon-btn nx-theme-toggle ${className}`} aria-label={`Thème actuel : ${active.label}. Changer de thème`} title={`Thème : ${active.label} — toucher pour changer`}>
      <Icon name="sun" size={19} />
      <span>{active.label}</span>
      <i className={`nx-theme-dot is-${theme}`} aria-hidden="true" />
    </button>
  );
}
