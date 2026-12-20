import type { GladysModule } from "@/types";
// Les identifiants techniques sont conservés pour préserver les routes et les données existantes.
export const modules: GladysModule[] = [
  { id:"code", name:"GLADYS Code", icon:"code", description:"Développement Full-Stack assisté par IA, génération et compréhension de code.", href:"/dashboard/code", status:"live" },
  { id:"asmr", name:"GLADYS Audio", icon:"mic", description:"Création de concepts, voix, prompts et contenus audio.", href:"/dashboard/asmr", status:"live" },
  { id:"music", name:"GLADYS Music", icon:"music", description:"Création de musiques originales à partir d’un prompt.", href:"/dashboard/music", status:"live" },
  { id:"video", name:"GLADYS Video", icon:"video", description:"Création et transformation de contenus vidéo.", href:"/dashboard/video", status:"live" },
  { id:"image", name:"GLADYS Image", icon:"image", description:"Création et retouche d’images par IA à partir d’un prompt.", href:"/dashboard/image", status:"live" },
  { id:"agents", name:"GLADYS Agents", icon:"brain", description:"Assistants spécialisés, analyse de PDF, ZIP et RAR, avec confidentialité Zero-Knowledge.", href:"/dashboard/agents", status:"live" },
];
