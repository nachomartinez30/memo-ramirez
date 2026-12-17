"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { gallery } from "@/content/site";

/** Vertical scroll is translated into a horizontal slide of photo cards. */
export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["5%", "-75%"]);

  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="Galería">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-8 pl-6">
          {gallery.map((item, i) => (
            <article
              key={item.title}
              className="group relative flex h-[70vh] w-[80vw] shrink-0 flex-col justify-end overflow-hidden rounded-3xl p-8 md:w-[40vw]"
            >
              <Image
                src={item.photo.src}
                alt={item.photo.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 768px) 40vw, 80vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <span className="absolute right-6 top-6 font-display text-8xl text-white/20">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="relative font-display text-5xl">{item.title}</h3>
              <p className="relative text-white/80">{item.caption}</p>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
