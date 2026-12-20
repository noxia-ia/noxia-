import type { Metadata } from "next";
import "@/styles/globals.css";
import "@/styles/gladys-theme.css";
import { SupportBubble } from "@/components/support/SupportBubble";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
export const metadata: Metadata = {
 title:"Gladys — HUMAN AI",
 description:"GLADYS AI, une intelligence artificielle bienveillante et à l'écoute.",
 icons:{icon:[{url:"/brand/gladys-logo.png",type:"image/png"}]},
};
const themeInit=`(function(){try{var t=localStorage.getItem("gladys-theme");var m={lavender:"peche",mint:"violet",sky:"cyan"};if(!["peche","violet","cyan"].includes(t))t=m[t]||"peche";document.documentElement.dataset.theme=t;document.documentElement.classList.add("gladys-theme-light",t==="peche"?"gladys-theme-lavender":t==="violet"?"gladys-theme-mint":"gladys-theme-sky")}catch(e){document.documentElement.dataset.theme="peche";document.documentElement.classList.add("gladys-theme-light","gladys-theme-lavender")}})();`;
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="fr" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet"/><script dangerouslySetInnerHTML={{__html:themeInit}}/></head><body><ThemeProvider>{children}<SupportBubble/></ThemeProvider></body></html>;
}