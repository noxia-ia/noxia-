"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const INTRO_KEY = "gladys-intro-seen";

export function GladysIntro() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);

    if (sessionStorage.getItem(INTRO_KEY) === "1" || media.matches) {
      setVisible(false);
      return;
    }

    const timers = [
      window.setTimeout(() => setPhase(1), 650),
      window.setTimeout(() => setPhase(2), 1500),
      window.setTimeout(() => setPhase(3), 2400),
      window.setTimeout(() => finish(), 4000),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, []);

  function finish() {
    sessionStorage.setItem(INTRO_KEY, "1");
    setVisible(false);
  }

  if (!visible || reducedMotion) return null;

  return (
    <div className="gladys-intro" role="dialog" aria-label="Introduction de GLADYS" aria-modal="true">
      <div className="gladys-intro__backdrop" />
      <div className="gladys-intro__orbit gladys-intro__orbit--one" />
      <div className="gladys-intro__orbit gladys-intro__orbit--two" />
      <div className="gladys-intro__core" aria-hidden="true" />

      <div className="gladys-intro__content">
        <div className="gladys-intro__logo-wrap">
          <Image
            src="/brand/gladys-ai.svg"
            alt="GLADYS AI"
            width={900}
            height={260}
            priority
            className="gladys-intro__logo"
          />
        </div>

        <div className="gladys-intro__copy" aria-live="polite">
          <p className={`gladys-intro__line ${phase >= 1 ? "is-visible" : ""}`}>
            Je suis <strong>GLADYS</strong>.
          </p>
          <p className={`gladys-intro__line ${phase >= 2 ? "is-visible" : ""}`}>
            Je peux t&apos;écouter, réfléchir, créer et avancer avec toi.
          </p>
          <p className={`gladys-intro__line gladys-intro__line--accent ${phase >= 3 ? "is-visible" : ""}`}>
            Imagine. Crée. Innove.
          </p>
        </div>

        <button type="button" onClick={finish} className="gladys-intro__skip">
          Passer l&apos;introduction
        </button>
      </div>
    </div>
  );
}

/** Nom de marque GLADYS AI ; alias conservé pour compatibilité interne. */
/** Alias historique conservé pendant la migration. */
export const NoxiaIntro = GladysIntro;
