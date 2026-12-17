"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { bands } from "@/content/site";

/** Vertical timeline of bands; the line draws itself as the user scrolls. */
export function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.5"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="trayectoria" className="mx-auto max-w-4xl px-6 py-40">
      <p className="mb-4 text-sm uppercase tracking-[0.5em] text-gold">Trayectoria</p>
      <h2 className="mb-20 font-display text-5xl md:text-7xl">Con los más grandes del regional</h2>

      <div ref={ref} className="relative pl-10">
        <div className="absolute left-3 top-0 h-full w-px bg-white/10" />
        <motion.div
          style={{ scaleY: lineScale }}
          className="absolute left-3 top-0 h-full w-px origin-top bg-gradient-to-b from-gold to-crimson"
        />

        {bands.map((band, i) => (
          <motion.div
            key={band.name}
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-20% 0px" }}
            transition={{ duration: 0.7, delay: i * 0.05 }}
            className="relative mb-16 last:mb-0"
          >
            <span className="absolute -left-[34px] top-2 h-4 w-4 rounded-full border-2 border-gold bg-black" />
            {band.years && <p className="text-sm tracking-widest text-gold">{band.years}</p>}
            <h3 className="font-display text-4xl md:text-5xl">{band.name}</h3>
            {band.note && <p className="text-white/60">{band.note}</p>}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
