"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
export type GladysTheme = "peche" | "violet" | "cyan";
const VALID: GladysTheme[] = ["peche","violet","cyan"];
const LEGACY: Record<string,GladysTheme> = {lavender:"peche",mint:"violet",sky:"cyan"};
export function applyGladysTheme(theme:GladysTheme):void{
 const root=document.documentElement;root.dataset.theme=theme;
 root.classList.remove("gladys-theme-lavender","gladys-theme-mint","gladys-theme-sky");
 root.classList.add(theme==="peche"?"gladys-theme-lavender":theme==="violet"?"gladys-theme-mint":"gladys-theme-sky");
 try{localStorage.setItem("gladys-theme",theme)}catch{/* stockage indisponible */}
 window.dispatchEvent(new CustomEvent("gladys-theme-change",{detail:theme}));
}
type ThemeContextValue={theme:GladysTheme;setTheme:(theme:GladysTheme)=>void};
const ThemeContext=createContext<ThemeContextValue|null>(null);
export function ThemeProvider({children}:{children:ReactNode}){
 const [theme,setThemeState]=useState<GladysTheme>("peche");
 useEffect(()=>{
  let stored="";try{stored=localStorage.getItem("gladys-theme")??""}catch{/* stockage indisponible */}
  const initial=VALID.includes(stored as GladysTheme)?stored as GladysTheme:LEGACY[stored]??"peche";
  setThemeState(initial);applyGladysTheme(initial);
  const onChange=(event:Event)=>{const value=(event as CustomEvent<GladysTheme>).detail;if(VALID.includes(value))setThemeState(value)};
  window.addEventListener("gladys-theme-change",onChange);return()=>window.removeEventListener("gladys-theme-change",onChange);
 },[]);
 const value=useMemo(()=>({theme,setTheme:(next:GladysTheme)=>{setThemeState(next);applyGladysTheme(next)}}),[theme]);
 return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useGladysTheme():ThemeContextValue{const value=useContext(ThemeContext);if(!value)throw new Error("useGladysTheme doit être utilisé dans ThemeProvider.");return value}
