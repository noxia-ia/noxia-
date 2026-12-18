import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/config";

// Le logo texte GLADYS AI est affiché en attendant le nouvel asset de marque.
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className={`noxia-logo ${compact ? "noxia-logo-compact" : ""}`} aria-label={site.name}>
      <span className="font-display text-xl font-semibold tracking-[0.18em] text-white">GLADYS <span className="text-violet-300">AI</span></span>
    </Link>
  );
}
