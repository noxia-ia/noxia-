import Image from "next/image";
import Link from "next/link";
import { footerLinks, site } from "@/lib/config";
export function Footer() {
  return (
    <footer className="border-t border-noxia-silver/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col items-start gap-3">
          <Image src="/brand/gladys-logo.png" alt="GLADYS — HUMAN AI" width={88} height={88} unoptimized className="h-auto w-[88px] object-contain" />
          <p className="font-semibold text-[var(--gladys-accent)]">{site.slogan}</p>
          <p className="mt-1 max-w-xs text-xs text-slate-600">GLADYS AI est réservé aux utilisateurs âgés de 15 ans et plus.</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600 md:max-w-md">
          {footerLinks.map(l => <li key={l.label}><Link href={l.href} className="transition hover:text-slate-950">{l.label}</Link></li>)}
        </ul>
      </div>
    </footer>
  );
}
