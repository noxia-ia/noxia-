"use client";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { mainNav } from "@/lib/config";
import { useToggle } from "@/hooks/useToggle";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
export function Header() {
  const menu = useToggle();
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex min-h-[76px] max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <Logo />
        <nav className="hidden min-w-0 items-center gap-5 text-sm text-slate-600 lg:flex">
          {mainNav.map(n => <Link key={n.label} href={n.href} className="whitespace-nowrap transition hover:text-slate-950">{n.label}</Link>)}
          <Link href="/register" className="whitespace-nowrap rounded-xl bg-[var(--gladys-accent)] px-4 py-2.5 font-semibold text-white shadow-sm transition hover:opacity-90">Commencer</Link>
          <ThemeToggle />
        </nav>
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button type="button" onClick={menu.toggle} className="grid min-h-11 min-w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-800" aria-expanded={menu.on} aria-label={menu.on ? "Fermer le menu" : "Ouvrir le menu"}>{menu.on ? "✕" : "☰"}</button>
        </div>
      </div>
      {menu.on && (
        <nav className="flex flex-col gap-1 border-t border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-lg lg:hidden">
          {mainNav.map(n => <Link key={n.label} href={n.href} onClick={menu.close} className="rounded-lg px-3 py-3 hover:bg-slate-50">{n.label}</Link>)}
          <Link href="/register" onClick={menu.close} className="mt-2 rounded-xl bg-[var(--gladys-accent)] px-4 py-3 text-center font-semibold text-white">Commencer</Link>
        </nav>
      )}
    </header>
  );
}
