"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { artist } from "@/content/site";

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Full-screen entrance shown on every visit. Browsers only allow audio after a user gesture,
 * so the "Entrar" click is what lets the background song start the moment the site opens.
 * On enter, the screen splits in two halves that slide to the sides, like an accordion opening.
 */
export function EntryGate({ onEnter }: { onEnter: (withSound: boolean) => void }) {
  const [open, setOpen] = useState(true);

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

  function enter(withSound: boolean) {
    // Must run inside the click handler so the browser treats it as user-initiated playback.
    onEnter(withSound);
    setOpen(false);
  }

  return (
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
            <p className="mb-4 text-sm uppercase tracking-[0.5em] text-gold">{artist.role}</p>
            <h1 className="font-display text-7xl leading-[0.9] md:text-9xl">{artist.name.toUpperCase()}</h1>
            <p className="mt-4 text-white/70">{artist.tagline}</p>

            <motion.button
              type="button"
              onClick={() => enter(true)}
              autoFocus
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="mt-12 rounded-full bg-gold px-12 py-5 text-lg font-semibold uppercase tracking-widest text-black shadow-[0_0_50px_rgba(212,160,23,0.5)]"
            >
              🔊 Entrar
            </motion.button>
            <button
              type="button"
              onClick={() => enter(false)}
              className="mt-5 text-xs uppercase tracking-widest text-white/50 underline-offset-4 hover:text-white hover:underline"
            >
              Entrar sin sonido
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
