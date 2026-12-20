"use client";
import { useEffect, useState } from "react";
const INTRO_KEY = "gladys-intro-seen";
export function GladysIntro() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    if (sessionStorage.getItem(INTRO_KEY) === "1" || media.matches) { setVisible(false); return; }
    const timers = [
      window.setTimeout(() => setPhase(1), 450),
      window.setTimeout(() => setPhase(2), 1100),
      window.setTimeout(() => setPhase(3), 1750),
      window.setTimeout(() => finish(), 2800),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);
  function finish() {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* session indisponible */ }
    setVisible(false);
  }
  if (!visible || reducedMotion) return null;
  return (
    <div className="gladys-intro" role="dialog" aria-label="Introduction de GLADYS" aria-modal="true">
      <div className="gladys-intro__content">
        <p className="gladys-intro__eyebrow">Bienvenue dans ton espace</p>
        <h1 className="gladys-intro__title">GLADYS <span>HUMAN AI</span></h1>
        <div className="gladys-intro__copy" aria-live="polite">
          <p className={"gladys-intro__line " + (phase >= 1 ? "is-visible" : "")}>Je suis GLADYS.</p>
          <p className={"gladys-intro__line " + (phase >= 2 ? "is-visible" : "")}>Je peux t&apos;écouter, réfléchir, créer et avancer avec toi.</p>
          <p className={"gladys-intro__line gladys-intro__line--accent " + (phase >= 3 ? "is-visible" : "")}>Imagine. Crée. Innove.</p>
        </div>
        <button type="button" onClick={finish} className="gladys-intro__skip">Passer l&apos;introduction</button>
      </div>
    </div>
  );
}
export const NoxiaIntro = GladysIntro;
