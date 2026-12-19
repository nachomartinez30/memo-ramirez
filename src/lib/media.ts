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

/** HTMLMediaElement.HAVE_FUTURE_DATA. Inlined so this can run under node:test without a DOM. */
const HAVE_FUTURE_DATA = 3;
/** HTMLMediaElement.HAVE_ENOUGH_DATA. The browser estimates it can play the track to the end. */
const HAVE_ENOUGH_DATA = 4;

/**
 * Ceiling before Entrar is offered even if canplaythrough never fires.
 * Long enough that a normal download of the track wins; browsers that refuse
 * to buffer before a gesture never fire that event, and the click then starts playback.
 */
export const ENTER_READY_FALLBACK_MS = 15_000;

/** Entrar stays hidden until the file can play through, or the fallback elapses. */
export function canOfferEnter(readyState: number, elapsedMs: number): boolean {
  return readyState >= HAVE_ENOUGH_DATA || elapsedMs >= ENTER_READY_FALLBACK_MS;
}

function isAbortError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "name" in err && err.name === "AbortError";
}

/**
 * Start playback from a user gesture.
 * The first play() is sometimes rejected with AbortError while the browser is still
 * settling a load ("interrupted by a new load request"). Retry once: immediately when
 * the element can already play, otherwise on the next canplay. Other failures
 * (NotAllowedError, a bad file) propagate so the caller can ask for another gesture.
 */
export function startPlayback(el: HTMLMediaElement): Promise<void> {
  const play = () => el.play().then(() => undefined);

  return play().catch((err: unknown) => {
    if (!isAbortError(err)) throw err;
    if (el.readyState >= HAVE_FUTURE_DATA) return play();

    return new Promise<void>((resolve, reject) => {
      const finish = (run: () => void) => {
        el.removeEventListener("canplay", onReady);
        el.removeEventListener("error", onFail);
        run();
      };
      const onReady = () => finish(() => play().then(resolve, reject));
      const onFail = () => finish(() => reject(err));
      el.addEventListener("canplay", onReady, { once: true });
      el.addEventListener("error", onFail, { once: true });
      if (el.readyState >= HAVE_FUTURE_DATA) onReady();
    });
  });
}

/** Fired on `window` whenever the showcase video starts or stops playing audibly. */
export const VIDEO_SOUND_EVENT = "site:video-sound";

export function emitVideoSound(el: HTMLVideoElement) {
  const audible = !el.paused && !el.muted;
  window.dispatchEvent(new CustomEvent<boolean>(VIDEO_SOUND_EVENT, { detail: audible }));
}

/** Events browsers accept as a user gesture that unlocks audio playback (scroll does not count). */
export const GESTURE_EVENTS = ["pointerdown", "keydown", "touchend"] as const;
