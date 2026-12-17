"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { artist, photos } from "@/content/site";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">
      {word}
    </motion.span>
  );
}

/** Portrait with parallax next to a bio that lights up word by word while scrolling. */
export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress: textProgress } = useScroll({ target: textRef, offset: ["start 0.85", "end 0.4"] });
  const { scrollYProgress: sectionProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const photoY = useTransform(sectionProgress, [0, 1], ["-10%", "10%"]);
  const frameRotate = useTransform(sectionProgress, [0, 1], [-6, 6]);
  const words = artist.bio.split(" ");

  return (
    <section
      id="sobre-mi"
      ref={sectionRef}
      className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-40 md:grid-cols-[2fr_3fr]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-sm"
      >
        <motion.div
          aria-hidden
          style={{ rotate: frameRotate }}
          className="absolute -inset-3 rounded-3xl border-2 border-gold/60"
        />
        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
          <motion.div style={{ y: photoY }} className="absolute -inset-y-[12%] inset-x-0">
            <Image
              src={photos.about.src}
              alt={photos.about.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 768px) 384px, 90vw"
              className="object-cover"
            />
          </motion.div>
        </div>
      </motion.div>

      <div>
        <p className="mb-8 text-sm uppercase tracking-[0.5em] text-gold">Sobre mí</p>
        <p ref={textRef} className="font-display text-4xl leading-tight md:text-5xl">
          {words.map((word, i) => (
            <Word
              key={i}
              word={word}
              progress={textProgress}
              range={[i / words.length, (i + 1) / words.length]}
            />
          ))}
        </p>
      </div>
    </section>
  );
}
