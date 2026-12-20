import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NOXIA_SUPPORT_EMAIL } from "@/lib/support";

export const metadata: Metadata = {
  title: "Politique de confidentialité — GLADYS HUMAN AI",
  description: "Informations sur les données personnelles traitées par GLADYS HUMAN AI.",
};

const sections = [
  ["1. Responsable et contact", [
    "GLADYS HUMAN AI fournit le site et ses fonctionnalités. L’identité juridique complète de l’entité qui exploite le service doit être ajoutée ici avant publication définitive. Pour toute question relative à vos données, écrivez à " + NOXIA_SUPPORT_EMAIL + "."
  ]],
  ["2. Données traitées", [
    "Lors de la création et de la gestion du compte, le service traite notamment le nom, l’adresse email, la date de naissance, le pays, la langue et la devise d’affichage que vous renseignez.",
    "Lorsque vous utilisez les fonctionnalités, les instructions, conversations, fichiers transmis, créations, informations de crédits et données techniques nécessaires au fonctionnement et à la sécurité peuvent également être traités."
  ]],
  ["3. Finalités", [
    "Ces données servent à créer et sécuriser votre compte, vérifier les conditions d’âge, fournir les fonctionnalités demandées, gérer les crédits et abonnements, répondre au support, prévenir les abus, assurer la sécurité et respecter les obligations légales applicables."
  ]],
  ["4. Base et caractère nécessaire", [
    "Les données indispensables à la création du compte et à la fourniture des fonctionnalités sont nécessaires à l’exécution du service. Les traitements de sécurité et de prévention des abus reposent sur la nécessité de protéger la plateforme et ses utilisateurs, dans les limites du droit applicable. Lorsqu’un consentement est requis, il est demandé séparément."
  ]],
  ["5. Prestataires et destinataires", [
    "Le service s’appuie sur des prestataires techniques pour l’hébergement, l’authentification, le stockage, la base de données et la distribution du site. Les accès sont limités à ce qui est nécessaire au fonctionnement du service. La liste exacte des prestataires, leurs rôles et leurs pays de traitement doit être confirmée et publiée par l’exploitant avant la mise en production."
  ]],
  ["6. Transferts internationaux", [
    "Selon l’emplacement des infrastructures et des prestataires, certaines données peuvent être traitées en dehors de votre pays. Les garanties et mécanismes applicables doivent être précisés par l’exploitant en fonction des prestataires et régions effectivement configurés."
  ]],
  ["7. Durée de conservation", [
    "Les données sont conservées pendant la durée nécessaire aux finalités annoncées, à la gestion du compte, à la sécurité et au respect des obligations légales. Les durées précises par catégorie (compte, facturation, support, journaux techniques et contenus) doivent être fixées et documentées par l’exploitant avant publication définitive. Une suppression de compte peut être demandée au support."
  ]],
  ["8. Sécurité", [
    "Des mesures techniques et organisationnelles raisonnables sont mises en œuvre pour protéger les données contre l’accès non autorisé, la perte, l’altération ou la divulgation. Aucun système ne peut toutefois garantir une sécurité absolue. Protégez vos identifiants et signalez toute activité suspecte."
  ]],
  ["9. Vos droits", [
    "Sous réserve du droit applicable, vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou l’opposition à certains traitements, ainsi que la portabilité lorsque ce droit s’applique. Vous pouvez également retirer un consentement lorsque le traitement repose sur celui-ci. Contactez le support pour exercer vos droits ; une vérification raisonnable de votre identité pourra être nécessaire."
  ]],
  ["10. Cookies et stockage local", [
    "Le site utilise des mécanismes techniques nécessaires à l’authentification et au maintien de la session. Il enregistre également localement votre préférence de thème afin de conserver votre choix d’affichage. Cette page ne déclare pas l’utilisation de cookies publicitaires ou de mesure d’audience ; tout outil de suivi supplémentaire doit être documenté et, lorsque nécessaire, soumis à votre consentement avant activation."
  ]],
  ["11. Mineurs", [
    "L’inscription est réservée aux personnes âgées d’au moins 15 ans. Les mineurs doivent utiliser le service avec l’autorisation et sous la responsabilité de leur parent ou représentant légal, conformément aux Conditions d’utilisation. Les données d’âge sont utilisées notamment pour appliquer les règles d’accès."
  ]],
  ["12. Modifications", [
    "Cette politique peut être mise à jour pour refléter l’évolution du service, des prestataires ou du droit applicable. La date de dernière mise à jour sera indiquée ci-dessous."
  ]]
] as const;

export default function PrivacyPage() {
  return <>
    <Header />
    <main className="gladys-legal-page">
      <div className="gladys-legal-wrap">
        <Link href="/" className="gladys-legal-back">← Retour à l’accueil</Link>
        <header className="gladys-legal-header">
          <p className="gladys-legal-eyebrow">GLADYS HUMAN AI</p>
          <h1>Politique de confidentialité</h1>
          <p>Comment les informations personnelles sont utilisées et protégées.</p>
          <p className="gladys-legal-updated">Mise à jour : 20 décembre 2026</p>
        </header>
        <div className="gladys-legal-content">
          <aside className="gladys-legal-notice">Important : cette politique est une base de transparence. L’identité juridique de l’exploitant, les prestataires et pays réellement utilisés, ainsi que les durées précises de conservation doivent être confirmés avant publication définitive.</aside>
          {sections.map(([title, paragraphs]) => <section key={title} id={"privacy-" + title.slice(0,2)}><h2>{title}</h2>{paragraphs.map(p => <p key={p}>{p}</p>)}</section>)}
          <section><h2>Contact</h2><p>Pour toute demande relative à vos données personnelles, contactez-nous via <Link href="/contact">la page Contact</Link> ou à l’adresse {NOXIA_SUPPORT_EMAIL}.</p></section>
        </div>
      </div>
    </main>
    <Footer />
  </>;
}
