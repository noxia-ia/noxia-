import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";
export const metadata: Metadata = {
  title: "GLADYS AI",
  description: "GLADYS AI, une intelligence artificielle bienveillante et à l&apos;écoute.",
  icons: { icon: "/brand/gladys-human-ai.svg", apple: "/brand/gladys-human-ai.svg" },
};
// Applique le thème clair AVANT l’affichage (pas de flash). Sombre par défaut. Le choix est mémorisé dans ce navigateur.
const themeInit = `(function(){try{if(localStorage.getItem("gladys-theme")==="light"){document.documentElement.classList.add("gladys-theme-light")}}catch(e){}})();`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body>{children}<SupportBubble /></body></html>;
}
