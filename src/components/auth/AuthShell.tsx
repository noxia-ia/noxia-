import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/config";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="auth-page relative grid min-h-screen place-items-center overflow-hidden bg-[#F8FAFC] px-4 py-10 sm:px-5">
      <div className="absolute right-3 top-3 z-10"><ThemeToggle /></div>
      <section className="auth-card relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
        <div className="auth-logo-frame mx-auto mb-3 flex w-fit items-center justify-center rounded-2xl bg-slate-50 px-5 py-3">
          <Logo />
        </div>
        <p className="auth-slogan text-center text-sm font-semibold text-slate-600">{site.slogan}</p>
        <h1 className="mt-7 text-center font-sans text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {children}
      </section>
    </main>
  );
}
