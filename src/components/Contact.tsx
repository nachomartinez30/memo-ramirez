"use client";

import { motion } from "framer-motion";
import { artist } from "@/content/site";

export function Contact() {
  return (
    <section id="contacto" className="px-6 py-40 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-3xl"
      >
        <p className="mb-4 text-sm uppercase tracking-[0.5em] text-gold">Contrataciones</p>
        <h2 className="font-display text-6xl md:text-8xl">¿Tu banda necesita fuego?</h2>
        <p className="mx-auto mt-6 max-w-lg text-white/70">
          Disponible para giras, grabaciones de estudio y presentaciones especiales.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={`mailto:${artist.email}`}
            className="rounded-full bg-gold px-8 py-4 font-semibold text-black transition-transform hover:scale-105"
          >
            {artist.email}
          </a>
          <a
            href={`tel:${artist.phone.replace(/\s/g, "")}`}
            className="rounded-full border border-white/30 px-8 py-4 transition-colors hover:border-gold hover:text-gold"
          >
            {artist.phone}
          </a>
        </div>
      </motion.div>
      <footer className="mt-32 text-xs uppercase tracking-widest text-white/30">
        © {artist.name}. {artist.role}.
      </footer>
    </section>
  );
}
