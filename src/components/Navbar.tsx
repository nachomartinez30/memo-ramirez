"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { artist } from "@/content/site";

const links = [
  { href: "#sobre-mi", label: "Sobre mí" },
  { href: "#duelo", label: "El Duelo" },
  { href: "#trayectoria", label: "Trayectoria" },
  { href: "#contacto", label: "Contacto" },
];

export function Navbar() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-black/40 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#inicio" className="font-display text-2xl tracking-widest text-gold">
          {artist.firstName.toUpperCase()}
        </a>
        <ul className="hidden gap-8 text-sm uppercase tracking-widest text-white/80 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-gold">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <motion.div
        aria-hidden
        className="h-0.5 origin-left bg-gradient-to-r from-crimson to-gold"
        style={{ scaleX: progress }}
      />
    </header>
  );
}
