import Image from "next/image";
import Link from "next/link";
import type { NoxiaModule } from "@/types";

const moduleArtwork: Record<string, string> = {
  code: "/brand/mod-tools.jpg",
  asmr: "/brand/mod-voice.jpg",
  music: "/brand/mod-voice.jpg",
  video: "/brand/mod-video.jpg",
  image: "/brand/mod-image.jpg",
  agents: "/brand/mod-tools.jpg",
};

export function ModuleCard({ m, linked = true }: { m: NoxiaModule; linked?: boolean }) {
  const artwork = moduleArtwork[m.id];
  const card = (
    <article className="h-full rounded-md border border-noxia-silver/15 bg-noxia-night p-6 transition-colors hover:border-violet-400/60">
      {artwork ? (
        <div className="relative mb-4 h-36 w-full overflow-hidden">
          <Image
            src={artwork}
            alt=""
            fill
            unoptimized
            priority={m.id === "image" || m.id === "video"}
            sizes="(max-width: 768px) 90vw, 30vw"
            className="object-contain"
          />
        </div>
      ) : (
        <div className="text-3xl" aria-hidden>{m.icon}</div>
      )}
      <h3 className="mt-4 font-display text-xl text-noxia-silver">{m.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-noxia-ash">{m.description}</p>
      <p className="mt-4 text-xs text-violet-300">{m.status === "soon" ? "Disponible prochainement" : "Ouvrir l'interface →"}</p>
    </article>
  );
  return linked ? <Link href={m.href} className="block">{card}</Link> : card;
}
