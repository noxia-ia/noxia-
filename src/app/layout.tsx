import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";
export const metadata: Metadata = {
  title: "GLADYS AI",
  description: "GLADYS AI, une intelligence artificielle bienveillante et à l'écoute.",
};
// Applique le thème clair par défaut AVANT l’affichage ; respecte un choix sombre déjà mémorisé.
const themeInit = `(function(){try{if(localStorage.getItem("noxia-theme")!=="dark"){document.documentElement.classList.add("noxia-theme-light")}}catch(e){}})();`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body>{children}<SupportBubble /></body></html>;
}
