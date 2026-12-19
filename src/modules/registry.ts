import type { NoxiaModule } from "@/types";
// Registre des capacités de GLADYS. Les identifiants techniques restent stables pour éviter de casser les données existantes.
export const modules: NoxiaModule[] = [
  { id:"code", name:"GLADYS Code", icon:"💻", description:"Développement Full-Stack assisté par IA.", href:"/dashboard/code", status:"live" },
  { id:"asmr", name:"GLADYS Audio", icon:"🎧", description:"Création de concepts, prompts et contenus audio.", href:"/dashboard/asmr", status:"live" },
  { id:"music", name:"GLADYS Music", icon:"🎵", description:"Création de musiques originales à partir d’un prompt.", href:"/dashboard/music", status:"live" },
  { id:"video", name:"GLADYS Vidéo", icon:"🎬", description:"Création et transformation de contenus vidéo.", href:"/dashboard/video", status:"live" },
  { id:"image", name:"GLADYS Image", icon:"🖼️", description:"Création d'images par IA à partir d'un prompt.", href:"/dashboard/image", status:"live" },
  { id:"agents", name:"GLADYS Agents", icon:"🤖", description:"Agents IA spécialisés et assistants personnalisables.", href:"/dashboard/agents", status:"live" },
];
