/** Shared helpers for the site's audio: volume fades and video ↔ background-music coordination. */

export type FrameRef = { current: number | null };

/** Smoothly move `el.volume` to `target` over `ms`, then call `onDone`. Cancels any fade already running on `frameRef`. */
export function fadeVolume(el: HTMLMediaElement, target: number, ms: number, frameRef: FrameRef, onDone?: () => void) {
  if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  const from = el.volume;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    el.volume = from + (target - from) * t;
    if (t < 1) {
      frameRef.current = requestAnimationFrame(step);
    } else {
      frameRef.current = null;
      onDone?.();
    }
  };
  frameRef.current = requestAnimationFrame(step);
}

/** Fired on `window` whenever the showcase video starts or stops playing audibly. */
export const VIDEO_SOUND_EVENT = "site:video-sound";

export function emitVideoSound(el: HTMLVideoElement) {
  const audible = !el.paused && !el.muted;
  window.dispatchEvent(new CustomEvent<boolean>(VIDEO_SOUND_EVENT, { detail: audible }));
}

/** Events browsers accept as a user gesture that unlocks audio playback (scroll does not count). */
export const GESTURE_EVENTS = ["pointerdown", "keydown", "touchend"] as const;
