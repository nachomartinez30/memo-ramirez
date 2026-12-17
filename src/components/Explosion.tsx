"use client";

import { motion } from "framer-motion";

const COLORS = ["#ffe07d", "#d4a017", "#ffffff", "#b3202e", "#ff8a3d"];
const PARTICLE_COUNT = 70;
const DURATION_MS = 1600;

export type Burst = {
  id: number;
  x: number;
  y: number;
  particles: { angle: number; distance: number; size: number; color: string; delay: number; spin: number }[];
};

/** Build a burst at (x, y). Random values are generated here, outside render, to keep rendering pure. */
export function createBurst(x: number, y: number): Burst {
  return {
    id: Date.now(),
    x,
    y,
    particles: Array.from({ length: PARTICLE_COUNT }, () => ({
      angle: Math.random() * Math.PI * 2,
      distance: 180 + Math.random() * 520,
      size: 4 + Math.random() * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      delay: Math.random() * 0.08,
      spin: (Math.random() - 0.5) * 720,
    })),
  };
}

export const BURST_DURATION_MS = DURATION_MS;

/** Flash, golden shockwave and sparks flying out from the burst origin, then falling. */
export function Explosion({ burst }: { burst: Burst }) {
  const { x, y } = burst;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
      {/* Screen flash */}
      <motion.div
        className="absolute inset-0 bg-[#fff3c4]"
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />

      {/* Core fireball */}
      <motion.div
        className="absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,#fff_0%,#ffe07d_30%,#d4a017_55%,transparent_70%)]"
        style={{ left: x - 80, top: y - 80 }}
        initial={{ scale: 0.2, opacity: 1 }}
        animate={{ scale: 4, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />

      {/* Shockwave rings */}
      {[0, 0.12].map((delay) => (
        <motion.div
          key={delay}
          className="absolute h-24 w-24 rounded-full border-4 border-gold"
          style={{ left: x - 48, top: y - 48 }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 18, opacity: 0 }}
          transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}

      {/* Sparks: fly out, then drop with a bit of gravity */}
      {burst.particles.map((p, i) => {
        const dx = Math.cos(p.angle) * p.distance;
        const dy = Math.sin(p.angle) * p.distance;
        return (
          <motion.span
            key={i}
            className="absolute rounded-[2px]"
            style={{
              left: x - p.size / 2,
              top: y - p.size / 2,
              width: p.size,
              height: p.size * (i % 3 === 0 ? 2.5 : 1),
              background: p.color,
              boxShadow: `0 0 ${p.size * 1.5}px ${p.color}`,
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              x: [0, dx * 0.85, dx],
              y: [0, dy * 0.85, dy + 160],
              opacity: [1, 1, 0],
              scale: [1, 0.9, 0.3],
              rotate: p.spin,
            }}
            transition={{ duration: DURATION_MS / 1000, delay: p.delay, times: [0, 0.4, 1], ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
