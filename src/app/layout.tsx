import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";

const siteTitle = "GLADYS AI";
const siteDescription = "GLADYS AI, une intelligence artificielle bienveillante et à l'écoute.";

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  applicationName: siteTitle,
  appleWebApp: {
    capable: true,
    title: siteTitle,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

// Applique le thème clair AVANT l'affichage (pas de flash). Sombre par défaut. Le choix est mémorisé dans ce navigateur.
const themeInit = `(function(){try{const theme=localStorage.getItem("gladys-theme")||localStorage.getItem("noxia-theme");if(theme==="light"){document.documentElement.classList.add("gladys-theme-light","noxia-theme-light")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body>{children}<SupportBubble /></body></html>;
}
