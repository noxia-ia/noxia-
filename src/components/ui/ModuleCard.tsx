import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { NoxiaModule } from "@/types";

const moduleIcons: Record<string, IconName> = {
  code: "code", asmr: "mic", music: "music", video: "video", image: "image", agents: "brain",
};

export function ModuleCard({ m, linked = true }: { m: NoxiaModule; linked?: boolean }) {
  const card = (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[var(--gladys-accent)] hover:shadow-md">
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-[var(--gladys-soft)] text-[var(--gladys-accent)]" aria-hidden="true">
        <Icon name={moduleIcons[m.id] ?? "sparkle"} size={25} />
      </div>
      <h3 className="font-display text-xl font-semibold text-slate-900">{m.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{m.description}</p>
      <p className="mt-5 text-xs font-semibold text-[var(--gladys-accent)]">{m.status === "soon" ? "Disponible prochainement" : "Découvrir GLADYS →"}</p>
    </article>
  );
  return linked ? <Link href={m.href} className="block h-full">{card}</Link> : card;
}
