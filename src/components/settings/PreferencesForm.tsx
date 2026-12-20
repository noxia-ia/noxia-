"use client";

import { useActionState, useEffect, useState } from "react";
import { savePreferencesAction, type SettingsState, type UserPreferences } from "@/app/dashboard/settings/actions";
import type { MessageKey } from "@/lib/i18n/messages";
import { applyGladysTheme, type GladysTheme } from "@/components/theme/ThemeProvider";

type Labels = Record<MessageKey, string>;
const input = "mt-1 min-h-11 w-full rounded-xl border border-noxia-silver/20 bg-noxia-night px-4 py-3 text-base text-noxia-silver focus:border-noxia-violet";
const idle: SettingsState = { status: "idle" };
type BrandTheme = "lavender" | "mint" | "sky";
const THEME_MAP: Record<BrandTheme, GladysTheme> = { lavender:"peche", mint:"violet", sky:"cyan" };

function applyAppearance(theme: BrandTheme, dark: boolean) {
  const root = document.documentElement;
  applyGladysTheme(THEME_MAP[theme]);
  root.classList.remove("gladys-theme-dark", "gladys-theme-light");
  root.classList.add(dark ? "gladys-theme-dark" : "gladys-theme-light");
  root.dataset.gladysDark = dark ? "true" : "false";
  try {
    localStorage.setItem("gladys-dark-mode", dark ? "true" : "false");
  } catch { /* stockage indisponible */ }
}

export function PreferencesForm({ labels, initial }: { labels: Labels; initial: UserPreferences }) {
  const [state, action, pending] = useActionState(savePreferencesAction, idle);
  const [theme, setTheme] = useState<BrandTheme>(initial.brand_theme);
  const [dark, setDark] = useState(initial.dark_mode);

  useEffect(() => { applyAppearance(initial.brand_theme, initial.dark_mode); }, [initial.brand_theme, initial.dark_mode]);

  function chooseTheme(value: BrandTheme) {
    setTheme(value);
    applyAppearance(value, dark);
  }
  function toggleDark(value: boolean) {
    setDark(value);
    applyAppearance(theme, value);
  }

  return (
    <form action={action} className="space-y-5">
      <section className="rounded-2xl border border-noxia-silver/15 bg-white/5 p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-2xl bg-white/90">
            <img src="/brand/gladys-human-ai.svg" alt="" className="h-11 w-11 object-contain" />
          </div>
          <div><strong className="block text-base text-noxia-silver">Gladys</strong><span className="text-xs tracking-[.18em] text-noxia-ash">HUMAN AI</span></div>
        </div>
        <p className="mb-3 text-sm font-semibold text-noxia-silver">Apparence</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {([
            { id: "lavender", label: "Pêche", desc: "Doux et chaleureux", colors: "from-[#FFF5F5] via-[#F48C8E] to-[#FECDD3]" },
            { id: "mint", label: "Violet", desc: "Créatif et apaisant", colors: "from-[#F5F3FF] via-[#7C5CFF] to-[#DDD6FE]" },
            { id: "sky", label: "Cyan", desc: "Clair et frais", colors: "from-[#F0F9FF] via-[#38BDF8] to-[#BAE6FD]" },
          ] as const).map(item => (
            <button key={item.id} type="button" onClick={() => chooseTheme(item.id)} aria-pressed={theme === item.id} className={`gladys-theme-choice gladys-theme-choice-${item.id === "lavender" ? "peche" : item.id === "mint" ? "violet" : "cyan"} rounded-xl border p-2 text-left transition sm:p-3 ${theme === item.id ? "border-violet-400 bg-violet-500/10 ring-1 ring-violet-400/40" : "border-noxia-silver/15 bg-white/5"}`}>
              <span className={`mb-2 block h-12 rounded-lg bg-gradient-to-br ${item.colors}`} />
              <span className="flex items-center justify-between gap-1 text-sm font-semibold text-noxia-silver">{item.label}{theme === item.id && <span aria-label="Sélectionné" className="text-violet-400">✓</span>}</span>
              <small className="block text-[10px] text-noxia-ash sm:text-xs">{item.desc}</small>
            </button>
          ))}
        </div>
        <input type="hidden" name="brand_theme" value={theme} />
        <label className="mt-5 flex min-h-12 items-center justify-between gap-4 border-t border-noxia-silver/10 pt-4">
          <span><strong className="block text-sm text-noxia-silver">Mode sombre (facultatif)</strong><small className="text-xs text-noxia-ash">Le mode clair reste activé par défaut</small></span>
          <input type="checkbox" name="dark_mode" checked={dark} onChange={e => toggleDark(e.target.checked)} className="h-5 w-5 accent-violet-500" />
        </label>
        <input type="hidden" name="locale" value="fr" />
      </section>

      <label className="flex min-h-12 items-center justify-between gap-4 border-t border-noxia-silver/10 pt-4">
        <span><span className="block text-sm text-noxia-silver">{labels["settings.notifications"]}</span><span className="text-xs text-noxia-ash">{labels["settings.notificationsHint"]}</span></span>
        <input type="checkbox" name="notifications_enabled" defaultChecked={initial.notifications_enabled} className="h-5 w-5 accent-violet-500" />
      </label>

      <div className="grid gap-4 border-t border-noxia-silver/10 pt-4 md:grid-cols-2">
        <label className="block text-sm text-noxia-ash">{labels["settings.voice"]}
          <select name="voice_preset" defaultValue={initial.voice_preset} className={input}>
            <option value="nova">{labels["settings.voiceNova"]}</option><option value="calm">{labels["settings.voiceCalm"]}</option><option value="warm">{labels["settings.voiceWarm"]}</option><option value="energetic">{labels["settings.voiceEnergetic"]}</option>
          </select>
        </label>
        <label className="block text-sm text-noxia-ash">{labels["settings.voiceSpeed"]}
          <select name="voice_speed" defaultValue={String(initial.voice_speed)} className={input}>
            <option value="0.75">0,75×</option><option value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option>
          </select>
        </label>
      </div>
      <label className="flex min-h-12 items-center justify-between gap-4 border-t border-noxia-silver/10 pt-4">
        <span><span className="block text-sm text-noxia-silver">{labels["settings.voiceAutoplay"]}</span><span className="text-xs text-noxia-ash">{labels["settings.voiceAutoplayHint"]}</span></span>
        <input type="checkbox" name="voice_autoplay" defaultChecked={initial.voice_autoplay} className="h-5 w-5 accent-violet-500" />
      </label>
      <div className="grid gap-4 border-t border-noxia-silver/10 pt-4 md:grid-cols-2">
        <label className="block text-sm text-noxia-ash">{labels["settings.noxia"]}
          <select name="response_style" defaultValue={initial.response_style} className={input}>
            <option value="balanced">{labels["settings.styleBalanced"]}</option><option value="concise">{labels["settings.styleConcise"]}</option><option value="creative">{labels["settings.styleCreative"]}</option><option value="professional">{labels["settings.styleProfessional"]}</option><option value="friendly">{labels["settings.styleFriendly"]}</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end pb-3 text-sm text-noxia-silver">
          <input type="checkbox" name="memory_enabled" defaultChecked={initial.memory_enabled} className="h-5 w-5 accent-violet-500" />{labels["settings.memoryEnabled"]}
        </label>
      </div>
      <div className="grid gap-3 border-t border-noxia-silver/10 pt-4 text-sm text-noxia-silver sm:grid-cols-2">
        <p><span className="block text-noxia-ash">Confidentialité</span>Vos préférences restent associées à votre compte.</p>
        <p><span className="block text-noxia-ash">Langue</span>Français</p>
        <p><span className="block text-noxia-ash">À propos de Gladys</span>Gladys HUMAN AI</p>
      </div>
      {state.status !== "idle" && <p role={state.status === "error" ? "alert" : "status"} className={`text-sm ${state.status === "error" ? "text-red-400" : "text-emerald-500"}`}>{state.status === "ok" ? labels[state.key] : (state.key ? labels[state.key] : state.message)}</p>}
      <button disabled={pending} className="min-h-11 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-900/15 disabled:opacity-60">{pending ? labels["settings.saving"] : labels["settings.savePreferences"]}</button>
    </form>
  );
}
