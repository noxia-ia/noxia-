import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";
export const metadata: Metadata = { title:"GLADYS — HUMAN AI", description:"GLADYS, une intelligence artificielle bienveillante pour créer, apprendre, réfléchir et avancer.", icons:{icon:[{url:"/brand/gladys-logo.png",type:"image/png"}]} };
const themeInit = '(function(){try{var t=localStorage.getItem("gladys-theme");if(["lavender","mint","sky"].indexOf(t)<0)t="lavender";document.documentElement.classList.add("gladys-theme-light","gladys-theme-"+t)}catch(e){document.documentElement.classList.add("gladys-theme-light","gladys-theme-lavender")}})();';
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeInit}} /></head><body>{children}<SupportBubble /></body></html>; }
