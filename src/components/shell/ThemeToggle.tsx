"use client";
import { useEffect, useState } from "react";
type GladysTheme = "lavender" | "mint" | "sky";
const THEMES: { id: GladysTheme; label: string }[] = [
  { id:"lavender", label:"Lavande" }, { id:"mint", label:"Menthe" }, { id:"sky", label:"Ciel" },
];
export function ThemeToggle({ className = "" }: { persist?: boolean; className?: string }) {
  const [theme,setTheme]=useState<GladysTheme>("lavender");
  function apply(value:GladysTheme) {
    const root=document.documentElement;
    root.classList.remove("gladys-theme-dark","gladys-theme-light","gladys-theme-peach","gladys-theme-violet","gladys-theme-cyan","gladys-theme-lavender","gladys-theme-mint","gladys-theme-sky");
    root.classList.add("gladys-theme-light","gladys-theme-"+value);
    root.dataset.gladysTheme=value;
    try { localStorage.setItem("gladys-theme",value); } catch { /* stockage indisponible */ }
    setTheme(value);
  }
  useEffect(()=>{
    let stored="";
    try { stored=localStorage.getItem("gladys-theme")??""; } catch { /* stockage indisponible */ }
    apply(THEMES.some(item=>item.id===stored)?stored as GladysTheme:"lavender");
  },[]);
  return <label className={"gladys-theme-select-wrap "+className}><span className="sr-only">Thème GLADYS</span><select value={theme} onChange={event=>apply(event.target.value as GladysTheme)} className="gladys-theme-select" aria-label="Choisir le thème GLADYS">{THEMES.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>;
}
