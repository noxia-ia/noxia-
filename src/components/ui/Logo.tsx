import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/config";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className={"noxia-logo " + (compact ? "noxia-logo-compact" : "")} aria-label={site.name}>
      <Image
        src="/brand/gladys-logo.png"
        alt="GLADYS — HUMAN AI"
        width={compact ? 64 : 88}
        height={compact ? 64 : 88}
        priority
        unoptimized
        className="noxia-logo-image h-auto w-auto max-w-full object-contain"
      />
    </Link>
  );
}
