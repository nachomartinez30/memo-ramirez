"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { artist, duel, photos } from "@/content/site";

/**
 * Sticky section: both names slide in from opposite sides and clash at the centre.
 * At the clash the face-off photo bursts from grey to full colour.
 * Name order matches the photo: the rival stands on the left, the artist on the right.
 */
export function Duel() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const leftX = useTransform(scrollYProgress, [0, 0.45], ["-100%", "0%"]);
  const rightX = useTransform(scrollYProgress, [0, 0.45], ["100%", "0%"]);
  const vsScale = useTransform(scrollYProgress, [0.4, 0.55], [0, 1]);
  const vsRotate = useTransform(scrollYProgress, [0.4, 0.55], [-90, 0]);
  const flash = useTransform(scrollYProgress, [0.45, 0.5, 0.6], [0, 0.7, 0]);

  // Photo: grey and dim before the clash, full colour right after it.
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.3, 1]);
  const photoOpacity = useTransform(scrollYProgress, [0, 0.45, 0.6], [0.2, 0.3, 1]);
  const grayscale = useTransform(scrollYProgress, [0.45, 0.6], [1, 0]);
  const photoFilter = useMotionTemplate`grayscale(${grayscale})`;
  const overlayOpacity = useTransform(scrollYProgress, [0.5, 0.65], [0.6, 0.15]);

  // Names step aside so the photo takes the stage; the story fades in at the bottom.
  const namesOpacity = useTransform(scrollYProgress, [0.6, 0.72], [1, 0]);
  const namesY = useTransform(scrollYProgress, [0.6, 0.72], [0, -80]);
  const textOpacity = useTransform(scrollYProgress, [0.7, 0.82], [0, 1]);
  const textY = useTransform(scrollYProgress, [0.7, 0.82], [40, 0]);

  return (
    <section id="duelo" ref={ref} className="relative h-[350vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale: photoScale, opacity: photoOpacity, filter: photoFilter }}
          className="absolute inset-0"
        >
          <Image
            src={photos.faceOff.src}
            alt={photos.faceOff.alt}
            fill
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[50%_35%]"
          />
        </motion.div>
        <motion.div aria-hidden style={{ opacity: overlayOpacity }} className="absolute inset-0 bg-ink" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <motion.div aria-hidden style={{ opacity: flash }} className="absolute inset-0 bg-gold" />

        <motion.div style={{ opacity: namesOpacity, y: namesY }} className="relative flex w-full flex-col items-center">
          <p className="mb-10 text-sm uppercase tracking-[0.5em] text-gold">{duel.title}</p>

          <div className="flex w-full flex-col items-center gap-4 md:flex-row md:justify-center md:gap-10">
            <motion.h2 style={{ x: leftX }} className="font-display text-6xl text-gold md:text-8xl">
              {duel.rival.toUpperCase()}
            </motion.h2>
            <motion.span
              style={{ scale: vsScale, rotate: vsRotate }}
              className="font-display text-7xl text-crimson md:text-9xl"
            >
              VS
            </motion.span>
            <motion.h2 style={{ x: rightX }} className="font-display text-6xl text-white md:text-8xl">
              {artist.name.toUpperCase()}
            </motion.h2>
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="absolute bottom-16 max-w-2xl px-6 text-center"
        >
          <p className="mb-3 text-sm uppercase tracking-[0.5em] text-gold">{duel.title}</p>
          <h3 className="font-display text-4xl md:text-6xl">{duel.headline}</h3>
          <p className="mt-4 text-white/80">{duel.body}</p>
        </motion.div>
      </div>
    </section>
  );
}
