import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canOfferEnter, ENTER_READY_FALLBACK_MS, startPlayback } from "./media.ts";

/**
 * Minimal stand-in for HTMLMediaElement. play() results are consumed in order.
 * "ok" resolves; an Error rejects. readyState below HAVE_FUTURE_DATA (3) waits for canplay.
 */
function fakeMedia(results: Array<"ok" | Error>, readyState: number) {
  const listeners = new Map<string, Array<() => void>>();
  let n = 0;
  let markArmed: (() => void) | undefined;
  const armed = new Promise<void>((resolve) => {
    markArmed = resolve;
  });
  const el = {
    readyState,
    armed,
    play() {
      const result = results[Math.min(n, results.length - 1)];
      n += 1;
      if (result instanceof Error) return Promise.reject(result);
      return Promise.resolve();
    },
    addEventListener(type: string, fn: () => void) {
      const list = listeners.get(type) ?? [];
      list.push(fn);
      listeners.set(type, list);
      if (type === "canplay") markArmed?.();
    },
    removeEventListener(type: string, fn: () => void) {
      listeners.set(
        type,
        (listeners.get(type) ?? []).filter((listener) => listener !== fn),
      );
    },
    emit(type: string) {
      for (const fn of [...(listeners.get(type) ?? [])]) fn();
    },
  };
  return el;
}

function abortError() {
  const err = new Error("The play() request was interrupted by a new load request.");
  err.name = "AbortError";
  return err;
}

function notAllowed() {
  const err = new Error("The play method is not allowed by the user agent.");
  err.name = "NotAllowedError";
  return err;
}

describe("canOfferEnter", () => {
  it("keeps Entrar hidden until the file can play through", () => {
    assert.equal(canOfferEnter(3, 2500), false);
    assert.equal(canOfferEnter(4, 0), true);
  });

  it("shows Entrar after the fallback when the browser never buffers", () => {
    assert.equal(canOfferEnter(1, ENTER_READY_FALLBACK_MS - 1), false);
    assert.equal(canOfferEnter(0, ENTER_READY_FALLBACK_MS), true);
  });
});

describe("startPlayback", () => {
  it("resolves when the first play() succeeds", async () => {
    const el = fakeMedia(["ok"], 4);
    await startPlayback(el as unknown as HTMLMediaElement);
  });

  it("retries once immediately when play() aborts and the element can already play", async () => {
    const el = fakeMedia([abortError(), "ok"], 4);
    await startPlayback(el as unknown as HTMLMediaElement);
  });

  it("retries on canplay when play() aborts before the file can start", async () => {
    const el = fakeMedia([abortError(), "ok"], 1);
    const pending = startPlayback(el as unknown as HTMLMediaElement);
    await Promise.race([
      el.armed,
      new Promise((_, reject) => setTimeout(() => reject(new Error("canplay listener was not armed")), 1000)),
    ]);
    el.emit("canplay");
    await pending;
  });

  it("does not retry when the browser blocks playback", async () => {
    const el = fakeMedia([notAllowed(), "ok"], 4);
    await assert.rejects(startPlayback(el as unknown as HTMLMediaElement), { name: "NotAllowedError" });
  });
});
