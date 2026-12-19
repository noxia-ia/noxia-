export type ModuleId = "code" | "asmr" | "video" | "image" | "music" | "agents";
export interface GladysModule { id: ModuleId; name: string; icon: string; description: string; href: string; status: "soon" | "live"; }
export type NoxiaModule = GladysModule; // alias de compatibilité temporaire
export interface NavItem { label: string; href: string; }
