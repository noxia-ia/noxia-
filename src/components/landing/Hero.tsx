import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/config";
export function Hero() {
  return (
    <section id="accueil" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-32">
        <div>
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-gladys-blue">Une IA proche de l'humain</p>
          <h1 className="font-display text-5xl tracking-[0.08em] text-white sm:text-6xl">{site.name}</h1>
          <p className="mt-4 font-display text-2xl text-gladys-violet">{site.slogan}</p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gladys-ash">
            Une intelligence artificielle bienveillante et à l'écoute, conçue pour créer, apprendre, réfléchir et avancer avec toi.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Button href="/register">Commencer gratuitement</Button>
            <Button href="#fonctionnalites" variant="ghost">Découvrir GLADYS</Button>
          </div>
        </div>
        <div className="relative mx-auto flex w-full max-w-md items-center justify-center" aria-label="Logo GLADYS AI">
          <Image
            src="/brand/gladys-ai.svg"
            alt="Logo GLADYS AI — Human AI"
            width={900}
            height={260}
            priority
            sizes="(max-width: 768px) 90vw, 42vw"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>
    </section>
  );
}
