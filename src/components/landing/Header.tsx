"use client";
import Image from "next/image";
import Link from "next/link";
import { mainNav } from "@/lib/config";
import { useToggle } from "@/hooks/useToggle";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
export function Header() {
 const menu=useToggle();
 return <header className="gladys-site-header sticky top-0 z-50"><div className="gladys-site-header__inner">
  <Link href="/" className="gladys-site-brand" aria-label="GLADYS — Accueil"><Image src="/brand/gladys-logo.png" alt="GLADYS HUMAN AI" width={190} height={76} priority unoptimized /></Link>
  <nav className="gladys-site-nav" aria-label="Navigation principale">{mainNav.filter(n=>n.label!=="Accueil"&&n.label!=="Connexion").map(n=><Link key={n.label} href={n.href}>{n.label}</Link>)}<Link href="/login" className="gladys-site-nav__login">Connexion</Link><Link href="/register" className="gladys-site-nav__cta">Commencer</Link><ThemeToggle /></nav>
  <div className="gladys-site-mobile"><ThemeToggle /><button type="button" onClick={menu.toggle} aria-expanded={menu.on} aria-label={menu.on?"Fermer le menu":"Ouvrir le menu"}>{menu.on?"✕":"☰"}</button></div>
 </div>{menu.on&&<nav className="gladys-site-mobile-menu" aria-label="Navigation mobile">{mainNav.map(n=><Link key={n.label} href={n.href} onClick={menu.close}>{n.label}</Link>)}<Link href="/register" onClick={menu.close} className="gladys-site-nav__cta">Commencer gratuitement</Link></nav>}</header>;
}