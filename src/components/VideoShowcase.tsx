"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { video } from "@/content/site";
import { emitVideoSound, fadeVolume, GESTURE_EVENTS } from "@/lib/media";

/** Sticky section where the live video grows from a card to full screen as the user scrolls. */
export function VideoShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const reduceMotion = useReducedMotion();
  const inView = useInView(sectionRef, { margin: "-20% 0px" });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const width = useTransform(scrollYProgress, [0, 0.5], ["60%", "100%"]);
  const height = useTransform(scrollYProgress, [0, 0.5], ["55vh", "100vh"]);
  const radius = useTransform(scrollYProgress, [0, 0.5], [32, 0]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);
  const captionOpacity = useTransform(scrollYProgress, [0.5, 0.7], [0, 1]);

  // Set when the visitor silences the video with the button; auto-unmute then stays off.
  const userMutedRef = useRef(false);
  const fadeRef = useRef<number | null>(null);

  // Play while visible and turn the sound on as soon as the section is in focus.
  // Browsers only allow audio after a user gesture (click, tap, key): scrolling does not count.
  // A previous click (Entrar) is not always enough for a later unmute, so a rejected play()
  // waits for the next gesture while this section is visible. Respects "reduce motion".
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (!inView || reduceMotion) {
      el.pause();
      el.muted = true;
      return;
    }

    let cancelled = false;
    let removeGesture = () => {};

    const arm = () => {
      removeGesture();
      const onGesture = () => {
        if (!userMutedRef.current) unmute();
      };
      GESTURE_EVENTS.forEach((type) => window.addEventListener(type, onGesture, { once: true }));
      removeGesture = () => GESTURE_EVENTS.forEach((type) => window.removeEventListener(type, onGesture));
    };

    const unmute = () => {
      if (cancelled || userMutedRef.current) return;
      el.muted = false;
      el.volume = 0.001;
      el.play()
        .then(() => {
          if (cancelled || userMutedRef.current) return;
          fadeVolume(el, 1, 800, fadeRef);
        })
        .catch(() => {
          // Blocked by the browser: stay silent and try again on the next real gesture.
          el.muted = true;
          el.play().catch(() => {});
          if (!cancelled && !userMutedRef.current) arm();
        });
    };

    el.play().catch(() => {});
    if (userMutedRef.current) {
      return () => {
        cancelled = true;
      };
    }

    const activation = navigator.userActivation;
    if (activation?.hasBeenActive || activation?.isActive) unmute();
    else arm();

    return () => {
      cancelled = true;
      removeGesture();
    };
  }, [inView, reduceMotion]);

  // Cancel any running volume fade on unmount.
  useEffect(() => () => {
    if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
  }, []);

  function toggleSound() {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    userMutedRef.current = nextMuted;
    el.muted = nextMuted;
    if (!nextMuted) {
      el.volume = 1;
      if (el.paused) el.play().catch(() => {});
    }
  }

  return (
    <section ref={sectionRef} className="relative h-[250vh]" aria-label="Video en vivo">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="absolute top-24 z-10 text-center"
        >
          <p className="text-sm uppercase tracking-[0.5em] text-gold">{video.title}</p>
          <h2 className="font-display text-5xl md:text-7xl">{video.headline}</h2>
        </motion.div>

        <motion.div
          style={{ width, height, borderRadius: radius }}
          className="relative mt-16 min-w-[90vw] overflow-hidden shadow-[0_0_80px_rgba(212,160,23,0.25)] md:min-w-0"
        >
          <video
            ref={videoRef}
            src={video.src}
            poster={video.poster}
            aria-label={video.label}
            muted
            onVolumeChange={(e) => {
              setMuted(e.currentTarget.muted);
              emitVideoSound(e.currentTarget);
            }}
            onPlay={(e) => emitVideoSound(e.currentTarget)}
            onPause={(e) => emitVideoSound(e.currentTarget)}
            loop
            playsInline
            preload="metadata"
            controls={!!reduceMotion}
            className="h-full w-full object-cover"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          <motion.p
            style={{ opacity: captionOpacity }}
            className="absolute bottom-8 left-8 font-display text-4xl md:text-6xl"
          >
            {video.headline}
          </motion.p>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={!muted}
            className="absolute right-8 top-24 rounded-full border border-white/40 bg-black/50 px-5 py-3 text-sm uppercase tracking-widest backdrop-blur transition-colors hover:border-gold hover:text-gold"
          >
            {muted ? "🔇 Activar sonido" : "🔊 Silenciar"}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
