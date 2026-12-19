"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { intro } from "@/content/site";
import { BURST_DURATION_MS, createBurst, Explosion, type Burst } from "./Explosion";

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Full-screen entrance shown on every visit. Browsers only allow audio after a user gesture,
 * so the "Entrar" click is what lets the background song start the moment the site opens.
 * "Entrar" stays disabled until the background track can start playing, so a fast click
 * cannot race ahead of the audio download.
 * On enter, the screen splits in two halves that slide to the sides, like an accordion opening;
 * "Entrar" also sets off an explosion from the button.
 */
export function EntryGate({
  onEnter,
  audioReady,
}: {
  onEnter: (withSound: boolean) => void;
  audioReady: boolean;
}) {
  const [open, setOpen] = useState(true);
  const [burst, setBurst] = useState<Burst | null>(null);

  // Remove the explosion layer once its animation is over.
  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(null), BURST_DURATION_MS + 200);
    return () => clearTimeout(timer);
  }, [burst]);

  // Lock scrolling while the gate is up.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  function enter(withSound: boolean, origin?: HTMLElement) {
    if (withSound && !audioReady) return;
    // Must run inside the click handler so the browser treats it as user-initiated playback.
    onEnter(withSound);
    if (!origin) {
      setOpen(false);
      return;
    }
    const rect = origin.getBoundingClientRect();
    setBurst(createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2));
    // Let the blast land for a moment before the gate opens.
    setTimeout(() => setOpen(false), 180);
  }

  return (
    <>
    {burst && <Explosion key={burst.id} burst={burst} />}
    <AnimatePresence>
      {open && (
        <div key="gate" role="dialog" aria-modal="true" aria-label="Entrada al sitio" className="fixed inset-0 z-[100]">
          <motion.div
            aria-hidden
            exit={{ x: "-100%" }}
            transition={{ duration: 1, ease: EASE }}
            className="absolute inset-y-0 left-0 w-1/2 border-r-4 border-gold bg-gradient-to-br from-[#5a0811] via-[#8b111e] to-ink"
          />
          <motion.div
            aria-hidden
            exit={{ x: "100%" }}
            transition={{ duration: 1, ease: EASE }}
            className="absolute inset-y-0 right-0 w-1/2 border-l-4 border-gold bg-gradient-to-bl from-[#5a0811] via-[#8b111e] to-ink"
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6 }}
            className="relative flex h-full flex-col items-center justify-center px-6 text-center"
          >
            <div className="flex max-w-2xl flex-col items-center rounded-3xl relative z-10 border border-gold/40 bg-ink/95 px-8 py-12 shadow-2xl backdrop-blur-md md:px-14">
            <p className="mb-4 text-sm uppercase tracking-[0.5em] text-gold">{intro.kicker}</p>
            <h2 className="font-display text-6xl leading-[0.9] md:text-8xl">{intro.title}</h2>
            <p className="mt-6 max-w-xl text-lg text-white/80">{intro.message}</p>

            <motion.button
              type="button"
              onClick={(e) => enter(true, e.currentTarget)}
              disabled={!audioReady}
              aria-busy={!audioReady}
              autoFocus={audioReady}
              whileHover={audioReady ? { scale: 1.05 } : undefined}
              whileTap={audioReady ? { scale: 0.97 } : undefined}
              className="mt-12 rounded-full bg-gold px-12 py-5 text-lg font-semibold uppercase tracking-widest text-black shadow-[0_0_50px_rgba(212,160,23,0.5)] disabled:cursor-wait disabled:opacity-60 disabled:shadow-none"
            >
              {audioReady ? intro.enter : intro.enterLoading}
            </motion.button>
            <button
              type="button"
              onClick={() => enter(false)}
              className="mt-5 text-xs uppercase tracking-widest text-white/50 underline-offset-4 hover:text-white hover:underline"
            >
              {intro.enterMuted}
            </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
