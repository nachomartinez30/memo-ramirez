"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { music } from "@/content/site";
import { canOfferEnter, ENTER_READY_FALLBACK_MS, fadeVolume, startPlayback, VIDEO_SOUND_EVENT } from "@/lib/media";
import { EntryGate } from "./EntryGate";

const VOLUME = 0.4;
/** Above zero: some browsers never open the output device if the first play() is silent. */
const START_VOLUME = 0.001;

/**
 * Site-wide background song with a floating play/pause button.
 * Browsers block audio until a user gesture, so playback starts from the entry gate's
 * "Entrar" click, right as the visitor enters the site.
 * The gate stays up until play() actually starts. A file that can already play still
 * sometimes rejects that first call while the load settles.
 * Fades out while the showcase video plays with sound and comes back afterwards.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);
  const duckedRef = useRef(false);
  const videoAudibleRef = useRef(false);
  const ownPauseRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [audioReady, setAudioReady] = useState(false);

  function start() {
    const el = audioRef.current;
    if (!el) return Promise.reject(new Error("missing audio"));
    if (userPausedRef.current || duckedRef.current) return Promise.resolve();
    if (el.paused) el.volume = START_VOLUME;
    return startPlayback(el).then(() => {
      const current = audioRef.current;
      if (!current || current !== el || userPausedRef.current) return;
      if (duckedRef.current) {
        ownPauseRef.current = true;
        current.pause();
        return;
      }
      fadeVolume(current, VOLUME, 1500, fadeRef);
    });
  }

  /** Called from the entry gate's click, so the browser allows playback with sound. */
  function enter(withSound: boolean): Promise<void> {
    userPausedRef.current = !withSound;
    duckedRef.current = false;
    if (!withSound) return Promise.resolve();
    return start();
  }

  // Entrar stays on "Cargando…" until the browser can play the track through.
  // The 15s ceiling only covers browsers that will not buffer before a gesture.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const started = performance.now();
    let reloaded = false;
    const markReady = () => {
      if (canOfferEnter(el.readyState, performance.now() - started)) setAudioReady(true);
    };
    markReady();
    const onError = () => {
      // Reloading a file that is already playing would abort it.
      if (reloaded || !el.paused || el.currentTime > 0) return;
      reloaded = true;
      el.load();
    };
    el.addEventListener("canplaythrough", markReady);
    el.addEventListener("error", onError);
    const timer = window.setTimeout(() => setAudioReady(true), ENTER_READY_FALLBACK_MS);
    return () => {
      el.removeEventListener("canplaythrough", markReady);
      el.removeEventListener("error", onError);
      window.clearTimeout(timer);
    };
  }, []);

  // Duck under the showcase video's sound. Ignore repeated notices: the video
  // rewrites its volume every frame while fading in, and each one would restart this fade.
  useEffect(() => {
    const onVideoSound = (e: Event) => {
      const el = audioRef.current;
      if (!el) return;
      const videoAudible = (e as CustomEvent<boolean>).detail;
      const video = document.querySelector("video");
      const videoIsPlaying = !!video && !video.paused;
      const resume = () => {
        duckedRef.current = false;
        start().catch(() => {
          duckedRef.current = true;
        });
      };
      // A muted video is not "audible", so this notice never changes when it
      // steals the song. Once that video has stopped, bring the song back anyway.
      if (videoAudible === videoAudibleRef.current) {
        if (!videoAudible && duckedRef.current && !userPausedRef.current && el.paused && !videoIsPlaying) {
          resume();
        }
        return;
      }
      videoAudibleRef.current = videoAudible;
      if (videoAudible && !el.paused && !userPausedRef.current) {
        duckedRef.current = true;
        fadeVolume(el, 0, 600, fadeRef, () => {
          ownPauseRef.current = true;
          el.pause();
        });
      } else if (!videoAudible && duckedRef.current && !userPausedRef.current) {
        resume();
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
      fadeVolume(el, 0, 400, fadeRef, () => {
        ownPauseRef.current = true;
        el.pause();
      });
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
        onPause={() => {
          setPlaying(false);
          if (ownPauseRef.current) {
            ownPauseRef.current = false;
            return;
          }
          if (userPausedRef.current) return;
          // A playing <video> pauses <audio> on some phones even when the video is muted.
          // Remember it so the song returns when the video stops.
          const video = document.querySelector("video");
          if (video && !video.paused) duckedRef.current = true;
        }}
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
