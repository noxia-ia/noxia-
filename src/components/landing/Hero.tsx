import Image from "next/image";
import { Button } from "@/components/ui/Button";
export function Hero() {
 return <section id="accueil" className="gladys-landing-hero"><div className="gladys-landing-hero__glow" aria-hidden="true" /><div id="gladys" className="gladys-landing-hero__inner">
  <div className="gladys-landing-hero__copy"><span className="gladys-eyebrow"><i /> L’intelligence artificielle, plus humaine</span>
   <h1>Une nouvelle façon<br /><span>de penser, créer</span><br />et avancer.</h1>
   <p>Rencontre GLADYS, ton espace intelligent pour donner vie à tes idées, apprendre, imaginer et accomplir davantage au quotidien.</p>
   <div className="gladys-landing-hero__actions"><Button href="/register">Découvrir GLADYS gratuitement</Button><Button href="#fonctionnalites" variant="ghost">Explorer les fonctionnalités <span aria-hidden="true">↗</span></Button></div>
   <div className="gladys-landing-proof"><span className="gladys-proof-check">✓</span> Un seul espace. De nombreuses possibilités.</div>
  </div><div className="gladys-landing-hero__visual"><div className="gladys-hero-orbit gladys-hero-orbit--one" /><div className="gladys-hero-orbit gladys-hero-orbit--two" />
   <div className="gladys-hero-logo-card"><Image src="/brand/gladys-logo.png" alt="GLADYS HUMAN AI" width={520} height={520} priority unoptimized /><span>HUMAN AI</span></div>
   <div className="gladys-float-note gladys-float-note--top"><span>✦</span> Imagine sans limite</div><div className="gladys-float-note gladys-float-note--bottom"><span>◌</span> Crée à ton rythme</div>
  </div></div><div className="gladys-landing-strip"><span>CRÉATIVITÉ</span><i /> <span>CONNAISSANCE</span><i /> <span>PRODUCTIVITÉ</span><i /> <span>INNOVATION</span></div></section>;
}