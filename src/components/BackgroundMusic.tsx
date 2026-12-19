"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { music } from "@/content/site";
import { fadeVolume, VIDEO_SOUND_EVENT } from "@/lib/media";
import { EntryGate } from "./EntryGate";

const VOLUME = 0.4;

/**
 * Site-wide background song with a floating play/pause button.
 * Browsers block audio until a user gesture, so playback starts from the entry gate's
 * "Entrar" click, right as the visitor enters the site.
 * Fades out while the showcase video plays with sound and comes back afterwards.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);
  const duckedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [audioReady, setAudioReady] = useState(false);

  function start() {
    const el = audioRef.current;
    if (!el || userPausedRef.current || duckedRef.current) return Promise.resolve();
    el.volume = 0;
    return el.play().then(() => fadeVolume(el, VOLUME, 1500, fadeRef));
  }

  /** Called from the entry gate's click, so the browser allows playback with sound. */
  function enter(withSound: boolean) {
    userPausedRef.current = !withSound;
    if (withSound && !audioReady) return;
    start().catch(() => {});
  }

  // Mark ready when enough of the file is buffered to start playback (or already cached).
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const markReady = () => setAudioReady(true);
    if (el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) markReady();
    el.addEventListener("canplay", markReady);
    return () => el.removeEventListener("canplay", markReady);
  }, []);

  // Duck under the showcase video's sound.
  useEffect(() => {
    const onVideoSound = (e: Event) => {
      const el = audioRef.current;
      if (!el) return;
      const videoAudible = (e as CustomEvent<boolean>).detail;
      if (videoAudible && !el.paused) {
        duckedRef.current = true;
        fadeVolume(el, 0, 600, fadeRef, () => el.pause());
      } else if (!videoAudible && duckedRef.current) {
        duckedRef.current = false;
        start().catch(() => {});
      }
    };
    window.addEventListener(VIDEO_SOUND_EVENT, onVideoSound);
    return () => window.removeEventListener(VIDEO_SOUND_EVENT, onVideoSound);
  }, []);

  useEffect(() => () => {
    if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
  }, []);

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      userPausedRef.current = true;
      fadeVolume(el, 0, 400, fadeRef, () => el.pause());
    } else {
      userPausedRef.current = false;
      duckedRef.current = false;
      start().catch(() => {});
    }
  }

  return (
    <>
      <EntryGate onEnter={enter} audioReady={audioReady} />
      <audio
        ref={audioRef}
        src={music.src}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? `Pausar música: ${music.title}` : `Reproducir música: ${music.title}`}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-gold/50 bg-black/70 py-3 pl-4 pr-5 text-xs uppercase tracking-widest text-white backdrop-blur transition-colors hover:border-gold hover:text-gold"
      >
        <span aria-hidden className="flex h-4 items-end gap-[3px]">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-[3px] origin-bottom rounded-full bg-gold"
              style={{ height: "100%" }}
              animate={playing ? { scaleY: [0.3, 1, 0.5, 0.9, 0.3] } : { scaleY: 0.25 }}
              transition={playing ? { duration: 1.1, repeat: Infinity, delay: i * 0.15 } : { duration: 0.3 }}
            />
          ))}
        </span>
        <span className="hidden sm:inline">{playing ? music.title : "Reproducir música"}</span>
      </button>
    </>
  );
}
