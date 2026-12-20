import Link from "next/link";
const steps = [
 { number:"01", title:"Choisis ton objectif", copy:"Image, vidéo, audio, réflexion ou conversation : commence par ce que tu souhaites accomplir." },
 { number:"02", title:"Exprime ton idée", copy:"Écris naturellement ce que tu as en tête. Pas besoin de maîtriser des outils complexes." },
 { number:"03", title:"Construis avec GLADYS", copy:"Explore, ajuste et fais évoluer ton idée dans ton espace personnel." },
];
export function HowItWorks() {
 return <section id="comment-ca-marche" className="gladys-how-section"><div className="gladys-how-inner"><div className="gladys-section-intro gladys-section-intro--left"><span className="gladys-eyebrow">Simple dès le premier instant</span><h2>De l’idée au résultat,<br /><span>en toute simplicité.</span></h2><p>GLADYS t’accompagne à chaque étape, sans compliquer ton quotidien.</p><Link href="/register" className="gladys-text-link">Créer mon espace <span>↗</span></Link></div>
  <ol className="gladys-how-steps">{steps.map(step => <li key={step.number}><span className="gladys-step-number">{step.number}</span><div><h3>{step.title}</h3><p>{step.copy}</p></div><span className="gladys-step-arrow">↗</span></li>)}</ol></div></section>;
}