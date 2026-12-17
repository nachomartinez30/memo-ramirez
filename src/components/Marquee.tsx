"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { bands } from "@/content/site";

/** Two rows of band names that slide in opposite directions as the page scrolls. */
export function Marquee() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);

  const row = Array.from({ length: 6 }, () => bands).flat().map((b) => b.name.toUpperCase()).join("  ✦  ");

  return (
    <div ref={ref} className="overflow-hidden border-y border-white/10 py-10" aria-label="Bandas">
      <motion.p style={{ x: left }} className="whitespace-nowrap font-display text-6xl text-white/90 md:text-8xl">
        {row}
      </motion.p>
      <motion.p
        style={{ x: right }}
        className="whitespace-nowrap font-display text-6xl text-transparent [-webkit-text-stroke:1px_var(--color-gold)] md:text-8xl"
      >
        {row}
      </motion.p>
    </div>
  );
}
