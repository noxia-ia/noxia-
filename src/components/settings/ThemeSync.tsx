"use client";
import { useEffect } from "react";
import { applyGladysTheme, type GladysTheme } from "@/components/theme/ThemeProvider";
type BrandTheme="lavender"|"mint"|"sky";
const MAP:Record<BrandTheme,GladysTheme>={lavender:"peche",mint:"violet",sky:"cyan"};
export function ThemeSync({theme,hasPref=true,brandTheme="lavender",darkMode=false}:{theme:"dark"|"light"|"system";hasPref?:boolean;brandTheme?:BrandTheme;darkMode?:boolean}){
 useEffect(()=>{
  const root=document.documentElement;let savedTheme="";let savedDark="";
  try{savedTheme=localStorage.getItem("gladys-theme")??"";savedDark=localStorage.getItem("gladys-dark-mode")??""}catch{/* stockage indisponible */}
  const legacy=savedTheme==="violet"?"mint":savedTheme==="cyan"?"sky":savedTheme==="peche"?"lavender":savedTheme;
  const selected=hasPref?MAP[brandTheme]:MAP[(["lavender","mint","sky"].includes(legacy)?legacy:brandTheme) as BrandTheme];
  const dark=hasPref?darkMode:savedDark==="true";
  applyGladysTheme(selected);root.classList.remove("gladys-theme-dark","gladys-theme-light");root.classList.add(dark?"gladys-theme-dark":"gladys-theme-light");root.dataset.gladysDark=dark?"true":"false";
  try{localStorage.setItem("gladys-dark-mode",String(dark))}catch{/* stockage indisponible */}
 },[theme,hasPref,brandTheme,darkMode]);
 return null;
}
