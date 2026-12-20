"use client";
import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/register/actions";
import { AGE_RESERVED } from "@/lib/safety/age";
import type { AuthFormState } from "@/lib/auth-types";
import { TextField } from "./TextField";
import { DobFields, AgeConfirm } from "./DobFields";
import { ENABLED_LOCALES, CURRENCIES, countryOptions, DEFAULT_LOCALE, DEFAULT_CURRENCY } from "@/lib/locale";

const cls = "auth-select mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 focus:border-[var(--gladys-accent)]";

export function RegisterForm({ initialRef = "" }: { initialRef?: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(registerAction, { status: "idle" });
  if (state.status === "success") return <p role="status" className="mt-6 text-slate-700">{state.message} <Link href="/login" className="auth-inline-link">Se connecter</Link></p>;
  return (
    <form action={formAction} className="mt-6 space-y-4">
      <TextField id="name" label="Nom" autoComplete="name" />
      <TextField id="email" label="Email" type="email" autoComplete="email" />
      <TextField id="password" label="Mot de passe" type="password" autoComplete="new-password" />
      <TextField id="confirm" label="Confirmer le mot de passe" type="password" autoComplete="new-password" />
      <div>
        <TextField id="ref" label="Code de parrainage (facultatif)" required={false} defaultValue={initialRef} autoComplete="off" maxLength={16} placeholder="Ex. A1B2C3D4" />
        <p className="mt-1 text-xs text-slate-500">12 crédits offerts à l'inscription, 5 de plus avec un code de parrainage valide.</p>
      </div>
      <label className="block text-sm text-slate-700">Pays d'origine
        <select name="country" required defaultValue="" className={cls}><option value="" disabled>— Choisir un pays —</option>{countryOptions(DEFAULT_LOCALE).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">Langue
          <select name="locale" defaultValue={DEFAULT_LOCALE} className={cls}>{ENABLED_LOCALES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select>
        </label>
        <label className="block text-sm text-slate-700">Devise d'affichage
          <select name="currency" defaultValue={DEFAULT_CURRENCY} className={cls}>{CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}</select>
        </label>
      </div>
      <DobFields />
      <p className="text-sm text-slate-600">{AGE_RESERVED}</p>
      <AgeConfirm text="Je confirme avoir au moins 15 ans et avoir fourni une date de naissance exacte." />
      <label className="flex items-start gap-3 text-sm leading-6 text-slate-700"><input type="checkbox" name="acceptTerms" required className="mt-1 h-4 w-4 accent-violet-600" /><span>J’ai lu et j’accepte les <Link href="/terms" target="_blank" className="auth-inline-link underline">Conditions d’utilisation</Link> et la <Link href="/privacy" target="_blank" className="auth-inline-link underline">Politique de confidentialité</Link>.</span></label>
      {state.status === "error" && <p role="alert" className="text-sm font-medium text-rose-700">{state.message}</p>}
      <button type="submit" disabled={pending} className="auth-primary-button w-full">{pending ? "Création…" : "Créer mon compte"}</button>
      <p className="text-center text-sm text-slate-600">Déjà inscrit ? <Link href="/login" className="auth-inline-link">Se connecter</Link></p>
    </form>
  );
}
