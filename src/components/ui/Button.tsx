import Link from "next/link";
import type { ReactNode } from "react";
export function Button({ href, children, variant="primary" }: { href: string; children: ReactNode; variant?: "primary"|"ghost" }) {
  const base = "inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition-colors";
  const styles = variant==="primary"
    ? "bg-[var(--gladys-accent)] text-white shadow-sm hover:opacity-90"
    : "border border-slate-300 bg-white text-slate-700 hover:border-[var(--gladys-accent)] hover:text-slate-950";
  return <Link href={href} className={`${base} ${styles}`}>{children}</Link>;
}
