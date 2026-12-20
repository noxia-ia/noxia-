const steps = ["Choisis ce dont tu as besoin", "Explique simplement ce que tu veux faire", "Laisse GLADYS t’accompagner"];
export function HowItWorks() {
  return (
    <section id="tarifs" className="mx-auto max-w-6xl px-5 py-20">
      <h2 className="font-display text-3xl text-slate-900">Comment ça marche</h2>
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="font-display text-3xl text-[var(--gladys-accent)]">{i + 1}</span>
            <p className="mt-3 text-slate-700">{s}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
