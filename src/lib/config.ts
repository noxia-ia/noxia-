import type { NavItem } from "@/types";
export const site = { name:"GLADYS AI", slogan:"Imaginez. Créez. Innovez." };
export const mainNav: NavItem[] = [
  { label:"Accueil", href:"/#accueil" }, { label:"Fonctionnalités", href:"/#fonctionnalites" },
  { label:"GLADYS", href:"/#gladys" }, { label:"Tarifs", href:"/pricing" }, { label:"Connexion", href:"/login" },
];
export const footerLinks: NavItem[] = [
  ...mainNav.slice(0,4), { label:"Conditions d’utilisation", href:"/terms" }, { label:"Confidentialité", href:"/privacy" }, { label:"Contact", href:"/contact" },
];
export const sidebarNav: NavItem[] = [
  { label:"Accueil", href:"/dashboard" }, { label:"Créer une image", href:"/dashboard/image" }, { label:"Créer une vidéo", href:"/dashboard/video" }, { label:"Mini-séries", href:"/dashboard/series" },
  { label:"Parler avec GLADYS", href:"/dashboard/agents" }, { label:"Studio Audio", href:"/dashboard/audio" }, { label:"Mes créations", href:"/dashboard/creations" }, { label:"Mes crédits", href:"/dashboard/credits" },
  { label:"Récompenses", href:"/dashboard/rewards" }, { label:"Parrainage", href:"/dashboard/parrainage" }, { label:"Historique", href:"/dashboard/creations?tab=conversation" }, { label:"Paramètres", href:"/dashboard/settings" },
];
