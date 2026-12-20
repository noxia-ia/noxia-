import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/config";

export function Hero() {
  return (
    <section id="accueil" className="relative overflow-hidden bg-[var(--gladys-soft)]">
      <div id="gladys" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gladys-accent)]">Une IA proche de l&apos;humain</p>
          <h1 className="font-display text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">{site.name}</h1>
          <p className="mt-4 font-display text-2xl text-[var(--gladys-accent)]">{site.slogan}</p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">Une intelligence artificielle bienveillante et à l&apos;écoute, conçue pour créer, apprendre, réfléchir et avancer avec toi.</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Button href="/register">Commencer gratuitement</Button>
            <Button href="#fonctionnalites" variant="ghost">Découvrir GLADYS</Button>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[260px] sm:max-w-[320px]" aria-label="Visuel GLADYS Human AI">
          <Image src="/brand/gladys-hero-concept.png" alt="GLADYS HUMAN AI" width={640} height={640} priority unoptimized sizes="(max-width: 640px) 90vw, 320px" className="mx-auto block h-auto w-full max-w-[260px] rounded-2xl object-contain sm:max-w-[320px]" />
        </div>
      </div>
    </section>
  );
}
