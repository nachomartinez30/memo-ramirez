"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import { stats } from "@/content/site";

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {value.toLocaleString("es-MX")}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 pb-32 md:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.7, delay: i * 0.1 }}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center"
        >
          <p className="font-display text-5xl text-gold md:text-6xl">
            <Counter to={stat.value} suffix={stat.suffix} />
          </p>
          <p className="mt-2 text-xs uppercase tracking-widest text-white/60">{stat.label}</p>
        </motion.div>
      ))}
    </section>
  );
}
