import Image from "next/image";
import Link from "next/link";
import { footerLinks, site } from "@/lib/config";
export function Footer() {
 return <footer className="gladys-site-footer"><div className="gladys-footer-cta"><div><span className="gladys-eyebrow">Ton prochain chapitre commence ici</span><h2>Et si tu donnais vie<br />à tes idées ?</h2></div><Link href="/register">Commencer avec GLADYS <span>↗</span></Link></div>
  <div className="gladys-footer-main"><div className="gladys-footer-brand"><Image src="/brand/gladys-logo.png" alt="GLADYS HUMAN AI" width={180} height={100} unoptimized /><p>{site.slogan}</p><small>Une intelligence artificielle pensée pour accompagner tes idées.</small></div><nav aria-label="Liens de pied de page">{footerLinks.map(l => <Link key={l.label} href={l.href}>{l.label}</Link>)}</nav></div>
  <div className="gladys-footer-bottom"><span>© {new Date().getFullYear()} GLADYS HUMAN AI. Tous droits réservés.</span><span>Conçu pour imaginer, créer et innover.</span></div></footer>;
}