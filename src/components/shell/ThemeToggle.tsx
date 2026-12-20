"use client";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { setThemeAction } from "@/app/dashboard/theme-actions";
import { applyGladysTheme, type GladysTheme as SignatureTheme } from "@/components/theme/ThemeProvider";

type GladysTheme = "lavender" | "mint" | "sky";
const SIGNATURE: Record<GladysTheme, SignatureTheme> = { lavender:"peche", mint:"violet", sky:"cyan" };
const THEMES: { id: GladysTheme; label: string }[] = [
  { id: "lavender", label: "Pêche" },
  { id: "mint", label: "Violet" },
  { id: "sky", label: "Cyan" },
];

export function ThemeToggle({ persist = false, className = "" }: { persist?: boolean; className?: string }) {
  const [theme, setTheme] = useState<GladysTheme>("lavender");
  const [, start] = useTransition();

  function apply(value: GladysTheme) {
    const root = document.documentElement;
    let storedDark = false;
    try { storedDark = localStorage.getItem("gladys-dark-mode") === "true"; } catch { /* stockage indisponible */ }
    const dark = root.dataset.gladysDark === "true" || storedDark;
    applyGladysTheme(SIGNATURE[value]);
    root.classList.remove("gladys-theme-dark", "gladys-theme-light");
    root.classList.add(dark ? "gladys-theme-dark" : "gladys-theme-light");
    setTheme(value);
  }

  useEffect(() => {
    let stored = "";
    try { stored = localStorage.getItem("gladys-theme") ?? ""; } catch { /* stockage indisponible */ }
    const legacy = stored === "violet" ? "mint" : stored === "cyan" ? "sky" : stored === "peche" ? "lavender" : stored;
    const initial = THEMES.some(item => item.id === legacy) ? legacy as GladysTheme : "lavender";
    apply(initial);
    const root = document.documentElement;
    const obs = new MutationObserver(() => {
      const active = THEMES.find(item => root.dataset.theme === SIGNATURE[item.id]);
      if (active) setTheme(active.id);
    });
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  function cycleTheme() {
    const next = THEMES[(THEMES.findIndex(item => item.id === theme) + 1) % THEMES.length];
    apply(next.id);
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
