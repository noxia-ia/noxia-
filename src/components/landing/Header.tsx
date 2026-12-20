"use client";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { useToggle } from "@/hooks/useToggle";
export function Header(){
 const menu=useToggle();
 return <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
  <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3"><Logo/>
   <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex"><Link href="#fonctionnalites" className="hover:text-slate-950">Fonctionnalités</Link><Link href="/about" className="hover:text-slate-950">À propos</Link><Link href="/login" className="hover:text-slate-950">Se connecter</Link><Link href="/signup" className="rounded-full px-5 py-2.5 font-semibold text-white" style={{background:"var(--gladys-signature)"}}>Commencer gratuitement</Link></nav>
   <div className="md:hidden"><button type="button" onClick={menu.toggle} className="min-h-11 min-w-11 rounded-full border border-slate-200 bg-white text-slate-700" aria-expanded={menu.on} aria-label="Ouvrir le menu">{menu.on?"✕":"☰"}</button></div>
  </div>
  {menu.on&&<nav className="flex flex-col gap-3 border-t border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 md:hidden"><Link href="#fonctionnalites" onClick={menu.close}>Fonctionnalités</Link><Link href="/about" onClick={menu.close}>À propos</Link><Link href="/login" onClick={menu.close}>Se connecter</Link><Link href="/signup" onClick={menu.close} className="rounded-full px-5 py-3 text-center font-semibold text-white" style={{background:"var(--gladys-signature)"}}>Commencer gratuitement</Link></nav>}
 </header>
}