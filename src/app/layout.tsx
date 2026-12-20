import type { Metadata } from "next";
import "@/styles/globals.css";
import { SupportBubble } from "@/components/support/SupportBubble";
export const metadata: Metadata = {
  title: "Gladys — HUMAN AI",
  description: "GLADYS AI, une intelligence artificielle bienveillante et à l'écoute.",
  icons: { icon: [{ url: "/brand/gladys-logo.png", type: "image/png" }] },
};
const themeInit = '(function(){try{var t=localStorage.getItem("gladys-theme");if(["peach","violet","cyan"].indexOf(t)<0)t="violet";document.documentElement.classList.add("gladys-theme-light","gladys-theme-"+t)}catch(e){document.documentElement.classList.add("gladys-theme-light","gladys-theme-violet")}})();';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body>{children}<SupportBubble /></body></html>;
}
