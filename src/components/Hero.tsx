"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { artist, photos } from "@/content/site";
import { AccordionWord } from "./AccordionM";
import { Accordion } from "./Accordion";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.8]);

  return (
    <section
      id="inicio"
      ref={ref}
      className="relative flex min-h-[120vh] flex-col items-center justify-center overflow-hidden"
    >
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
        <Image
          src={photos.hero.src}
          alt={photos.hero.alt}
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[50%_30%]"
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/60 to-ink" />

      <motion.div
        aria-hidden
        style={{ scale: glowScale }}
        className="absolute h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(212,160,23,0.25),transparent_60%)]"
      />

      <motion.div style={{ y: titleY, opacity: titleOpacity }} className="relative z-10 px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-4 text-sm uppercase tracking-[0.5em] text-gold"
        >
          {artist.role}
        </motion.p>
        <h1 className="font-display text-[18vw] leading-[0.85] md:text-[12rem]">
          {[artist.firstName, artist.lastName].map((word, i) => (
            <motion.span
              key={word}
              className="block"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              {word === artist.lastName ? (
                <AccordionWord text={word.toUpperCase()} progress={scrollYProgress} />
              ) : (
                word.toUpperCase()
              )}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mx-auto mt-6 max-w-md text-lg text-white/70"
        >
          {artist.tagline}
        </motion.p>
      </motion.div>

      <div className="relative z-10 mt-12 flex w-full justify-center px-4">
        <Accordion progress={scrollYProgress} />
      </div>

      <motion.div
        aria-hidden
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs uppercase tracking-widest text-white/40"
      >
        Desliza
      </motion.div>
    </section>
  );
}
