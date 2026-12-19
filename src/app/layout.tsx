import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";
export const metadata: Metadata = {
  title: "Gladys — HUMAN AI",
  description: "GLADYS AI, une intelligence artificielle bienveillante et à l'écoute.",
  icons: { icon: [{ url: "/brand/gladys-human-ai.svg", type: "image/svg+xml" }], apple: [{ url: "/brand/gladys-human-ai.svg", type: "image/svg+xml" }] },
};
// Applique le thème choisi AVANT l’affichage pour éviter un flash de couleurs.
const themeInit = `(function(){try{var t=localStorage.getItem("gladys-theme");if(!["lavender","mint","sky"].includes(t))t="lavender";document.documentElement.classList.add("gladys-theme-light","gladys-theme-"+t)}catch(e){document.documentElement.classList.add("gladys-theme-light","gladys-theme-lavender")}})();`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body>{children}<SupportBubble /></body></html>;
}
