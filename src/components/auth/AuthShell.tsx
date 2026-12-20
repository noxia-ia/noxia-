import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="gladys-auth-page">
      <div className="gladys-auth-topbar">
        <Link href="/" aria-label="GLADYS — Accueil" className="gladys-auth-brand">
          <Image src="/brand/gladys-logo.png" alt="GLADYS HUMAN AI" width={190} height={76} priority unoptimized />
        </Link>
        <div className="gladys-auth-top-actions">
          <span>Déjà membre ?</span>
          <Link href="/login">Connexion</Link>
          <ThemeToggle />
        </div>
      </div>
      <div className="gladys-auth-layout">
        <aside className="gladys-auth-intro">
          <span className="gladys-auth-kicker"><i /> VOTRE ESPACE PERSONNEL</span>
          <h1>Faites place à une IA qui vous <em>comprend.</em></h1>
          <p>Créez votre compte GLADYS et découvrez un espace intelligent pour apprendre, créer et avancer à votre rythme.</p>
          <div className="gladys-auth-benefits">
            <div><span>✦</span><section><strong>Une expérience personnelle</strong><small>Des outils adaptés à vos besoins.</small></section></div>
            <div><span>⌁</span><section><strong>Vos données protégées</strong><small>Un compte sécurisé et privé.</small></section></div>
            <div><span>＋</span><section><strong>12 crédits offerts</strong><small>Commencez à explorer dès l'inscription.</small></section></div>
          </div>
          <div className="gladys-auth-orb" aria-hidden="true" />
        </aside>
        <section className="gladys-auth-card">
          <div className="gladys-auth-mobile-brand">
            <Image src="/brand/gladys-logo.png" alt="GLADYS HUMAN AI" width={150} height={60} priority unoptimized />
          </div>
          <div className="gladys-auth-heading">
            <span>BIENVENUE CHEZ GLADYS</span>
            <h2>{title}</h2>
            <p>Quelques informations pour créer votre espace personnel.</p>
          </div>
          {children}
          <p className="gladys-auth-legal">En créant un compte, vous acceptez nos conditions d’utilisation et notre politique de confidentialité.</p>
        </section>
      </div>
      <footer className="gladys-auth-footer">© {new Date().getFullYear()} GLADYS HUMAN AI <span>•</span> Votre intelligence, à vos côtés.</footer>
    </main>
  );
}
