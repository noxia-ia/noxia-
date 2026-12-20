import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
export function AuthShell({title,children}:{title:string;children:ReactNode}){
 return <main className="gladys-auth relative grid min-h-screen place-items-center px-5 py-12"><div className="gladys-auth-card relative w-full max-w-md rounded-3xl p-7 sm:p-9"><div className="flex justify-center"><Logo/></div><h1 className="mt-7 text-center font-display text-2xl font-bold">{title}</h1>{children}</div></main>;
}