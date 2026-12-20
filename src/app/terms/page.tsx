import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Conditions d’utilisation — GLADYS HUMAN AI",
  description: "Conditions encadrant l’accès et l’utilisation de GLADYS HUMAN AI.",
};

const sections: { title: string; body: string[]; bullets?: string[] }[] = [
  { title: "Informations sur l’exploitant", body: ["GLADYS HUMAN AI est un service exploité à titre personnel par LARE Y. Jean de La Croix, personne physique de nationalité togolaise, établi à Lomé, Togo. Contact : Princezapparro@gmail.com. GLADYS HUMAN AI est le nom du service et ne désigne pas une société distincte."] },
  {
    title: "1. Objet et acceptation",
    body: [
      "Les présentes conditions encadrent l’accès au site et l’utilisation des services GLADYS HUMAN AI (« GLADYS »), notamment l’assistant conversationnel et les outils de génération, de création et de traitement de contenus.",
      "En créant un compte, en accédant à un service ou en l’utilisant, vous reconnaissez avoir lu et accepté ces conditions. Si vous ne les acceptez pas, n’utilisez pas GLADYS.",
    ],
  },
  {
    title: "2. Accès et compte",
    body: [
      "Vous devez fournir des informations exactes lors de l’inscription, protéger vos identifiants et signaler rapidement toute utilisation non autorisée de votre compte. Vous êtes responsable des activités réalisées depuis votre compte, sauf lorsque la loi applicable en dispose autrement.",
      "L’accès est réservé aux personnes âgées d’au moins 15 ans. Si vous êtes mineur, vous devez utiliser le service avec l’autorisation et sous la responsabilité de votre parent ou représentant légal. Certaines fonctionnalités peuvent être soumises à des conditions d’âge supplémentaires.",
      "Nous pouvons suspendre temporairement l’accès pour maintenance, sécurité, prévention des abus ou raisons techniques. Nous nous efforçons, dans la mesure du possible, de limiter les interruptions.",
    ],
  },
  {
    title: "3. Utilisation autorisée",
    body: [
      "Vous vous engagez à utiliser GLADYS conformément à la loi et aux présentes conditions. Vous ne devez pas notamment :",
    ],
    bullets: [
      "utiliser le service pour commettre une infraction, menacer, harceler, diffamer ou porter atteinte aux droits d’autrui ;",
      "créer ou diffuser du contenu visant à tromper, usurper une identité, exploiter ou mettre en danger une personne ;",
      "téléverser des fichiers malveillants, tenter de contourner les protections ou perturber le fonctionnement de la plateforme ;",
      "accéder sans autorisation aux comptes, données, systèmes ou infrastructures de GLADYS ou de tiers ;",
      "extraire, copier, revendre ou exploiter le service de manière abusive, automatisée ou contraire aux droits de GLADYS ou de tiers.",
    ],
  },
  {
    title: "4. Intelligence artificielle et contenus générés",
    body: [
      "Les réponses et créations générées par une intelligence artificielle peuvent être inexactes, incomplètes, inadaptées ou similaires à des contenus existants. Elles ne constituent pas un avis professionnel, notamment médical, juridique, financier ou fiscal.",
      "Vous devez vérifier les résultats avant de les utiliser ou de les diffuser et exercer votre propre jugement. Ne prenez pas une décision importante sur la seule base d’une réponse de GLADYS.",
      "Vous restez responsable des instructions, fichiers et contenus que vous soumettez, ainsi que de l’utilisation que vous faites des résultats. N’envoyez pas de données confidentielles ou sensibles si vous n’êtes pas autorisé à le faire.",
    ],
  },
  {
    title: "5. Propriété intellectuelle et contenus des utilisateurs",
    body: [
      "La marque GLADYS, son identité visuelle, ses interfaces, logiciels, éléments graphiques et contenus propres restent protégés et appartiennent à leurs titulaires respectifs. Les présentes conditions ne vous accordent aucun droit de propriété sur ces éléments.",
      "Vous conservez les droits que vous détenez sur les contenus que vous fournissez. Vous autorisez GLADYS, dans la mesure nécessaire à l’exécution du service, à traiter ces contenus pour recevoir vos demandes et produire les résultats sollicités. Vous garantissez disposer des droits et autorisations nécessaires sur les contenus transmis.",
      "Les droits applicables aux résultats générés peuvent dépendre de la nature du résultat, des droits de tiers et des conditions des technologies utilisées. Il vous appartient de vérifier que votre utilisation et votre publication des résultats sont autorisées.",
    ],
  },
  {
    title: "6. Crédits, abonnements et paiements",
    body: [
      "Les fonctionnalités payantes, les prix, les volumes de crédits et les éventuelles limites sont présentés sur la page Tarifs ou dans votre espace utilisateur au moment de l’offre. Les montants affichés et les conditions communiquées lors de l’achat prévalent pour la commande concernée.",
      "À la date de mise à jour des présentes conditions, l’activation de certaines offres peut être effectuée manuellement après confirmation par l’équipe GLADYS. Un choix de formule ou une demande de paiement ne vaut pas confirmation d’activation tant que celle-ci n’a pas été validée.",
      "Les crédits sont personnels, liés au compte concerné et ne peuvent être transférés ou revendus. Leur durée de validité, les limites d’utilisation et les conditions de renouvellement sont celles indiquées au moment de l’achat ou dans votre compte.",
      "Toute demande concernant un paiement, une activation, une erreur de facturation ou un remboursement doit être adressée au support. Les droits impératifs dont vous bénéficiez en vertu de la loi applicable restent inchangés.",
    ],
  },
  {
    title: "7. Disponibilité et évolution du service",
    body: [
      "GLADYS évolue régulièrement. Nous pouvons ajouter, modifier, suspendre ou retirer une fonctionnalité, notamment pour des raisons techniques, de sécurité, de conformité ou d’amélioration du service. Lorsqu’un changement affecte substantiellement une offre payante en cours, nous nous efforçons d’en informer les utilisateurs concernés.",
      "Nous mettons en œuvre des efforts raisonnables pour assurer le fonctionnement du service, sans garantir une disponibilité permanente, une absence d’erreur ni la conservation indéfinie de tout contenu.",
    ],
  },
  {
    title: "8. Suspension et résiliation",
    body: [
      "Vous pouvez cesser d’utiliser GLADYS à tout moment. Vous pouvez demander de l’aide au support pour toute question relative à votre compte.",
      "En cas de violation des présentes conditions, d’activité frauduleuse, de risque pour la sécurité ou d’obligation légale, nous pouvons limiter ou suspendre l’accès, de manière proportionnée aux circonstances et sous réserve des règles impératives applicables.",
    ],
  },
  {
    title: "9. Responsabilité",
    body: [
      "Dans les limites autorisées par la loi, vous êtes responsable de vos usages du service, de vos instructions et des décisions prises à partir des résultats générés. GLADYS ne garantit pas que les résultats répondent à un besoin particulier.",
      "Aucune disposition des présentes conditions n’a pour effet d’exclure ou de limiter une responsabilité qui ne peut légalement l’être, ni de supprimer les droits impératifs reconnus aux utilisateurs ou consommateurs.",
    ],
  },
  {
    title: "10. Données personnelles",
    body: [
      "Certaines données sont nécessaires à la création du compte, à la sécurité, au fonctionnement des fonctionnalités et à l’assistance. Les informations fournies doivent être pertinentes et exactes. Pour toute question ou demande relative à vos données personnelles, contactez l’équipe via la page Contact.",
      "N’intégrez pas dans vos demandes des données personnelles concernant une autre personne sans base légitime ni autorisation appropriée.",
    ],
  },
  {
    title: "11. Modification des conditions",
    body: [
      "Nous pouvons mettre à jour ces conditions pour tenir compte de l’évolution du service, de ses fonctionnalités ou des exigences légales. La date de mise à jour figure en haut de cette page. En cas de modification substantielle, nous prendrons des mesures raisonnables pour en informer les utilisateurs. La poursuite de l’utilisation après l’entrée en vigueur des nouvelles conditions vaut acceptation, dans la mesure permise par la loi.",
    ],
  },
  {
    title: "12. Droit applicable et contact",
    body: [
      "Les présentes conditions sont soumises aux règles impératives applicables. Tout différend sera traité par les juridictions compétentes conformément aux règles de compétence applicables, sans priver l’utilisateur des protections légales dont il bénéficie.",
      "Pour toute question concernant ces conditions, un compte, une commande ou le fonctionnement de GLADYS, vous pouvez contacter l’équipe depuis la page Contact.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="gladys-legal-page">
        <div className="gladys-legal-wrap">
          <Link href="/" className="gladys-legal-back">← Retour à l’accueil</Link>
          <header className="gladys-legal-heading">
            <span>GLADYS HUMAN AI · INFORMATIONS LÉGALES</span>
            <h1>Conditions d’utilisation</h1>
            <p>Les règles essentielles pour utiliser GLADYS de manière responsable et en toute clarté.</p>
            <small>Dernière mise à jour : 20 décembre 2026</small>
          </header>
          <nav className="gladys-legal-toc" aria-label="Sommaire des conditions">
            <strong>Dans cette page</strong>
            <div>{sections.map((section, index) => <a key={section.title} href={`#section-${index + 1}`}>{section.title}</a>)}</div>
          </nav>
          <div className="gladys-legal-content">
            {sections.map((section, index) => (
              <section id={`section-${index + 1}`} key={section.title}>
                <h2>{section.title}</h2>
                {section.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && <ul>{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
              </section>
            ))}
          </div>
          <aside className="gladys-legal-note">
            <strong>Une question ?</strong>
            <p>Notre équipe peut vous aider pour votre compte, vos crédits ou l’utilisation de GLADYS.</p>
            <Link href="/contact">Contacter l’équipe <span aria-hidden="true">↗</span></Link>
          </aside>
          <p className="gladys-legal-disclaimer">Ces conditions décrivent le service exploité à titre personnel. Les informations opérationnelles et les obligations réglementaires applicables doivent être maintenues à jour.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
