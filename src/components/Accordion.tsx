"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/*
 * Illustrated accordion split into three SVG pieces so it can open on scroll:
 * the red ends keep their proportions and travel outwards, the bellows stretch between them.
 * Geometry comes from a single 1000×500 drawing; each piece keeps its original coordinates
 * through its own viewBox. Gradient/filter ids are prefixed with `acc-` (one accordion per page).
 */

// Original drawing measurements (viewBox units).
const SIDE = { width: 262, height: 452 }; // red ends: y 24 → 476
const BELLOWS_HEIGHT = 432; // bellows incl. gold mouldings: y 34 → 466

const FOLDS = 16;
const KEYS = 10;
const BUTTON_ROWS = 4;
const BUTTON_COLS = 3;

const HEIGHT = "min(280px, 40vw)";
const CLOSED_BELLOWS_PX = 24;
const OPEN_BELLOWS_PX = 620;
const OPEN_BELLOWS_VW = 46;

function SideDefs() {
  return (
    <defs>
      <linearGradient id="acc-body" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b81d2d" />
        <stop offset="50%" stopColor="#8b111e" />
        <stop offset="100%" stopColor="#5a0811" />
      </linearGradient>
      <linearGradient id="acc-body-edge" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ff6b7a" stopOpacity="0.55" />
        <stop offset="50%" stopColor="#ffffff" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#2b0207" stopOpacity="0.6" />
      </linearGradient>
      <linearGradient id="acc-brass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffe07d" />
        <stop offset="45%" stopColor="#d49b1a" />
        <stop offset="100%" stopColor="#7c5303" />
      </linearGradient>
      <linearGradient id="acc-key" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#fffdf9" />
        <stop offset="75%" stopColor="#efe9df" />
        <stop offset="100%" stopColor="#cfc6b8" />
      </linearGradient>
      <filter id="acc-body-shadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.5" />
      </filter>
      <filter id="acc-part-shadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="1.5" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.45" />
      </filter>
    </defs>
  );
}

function SideBody({ x, panelOpacity }: { x: number; panelOpacity: number }) {
  return (
    <>
      <rect x={x} y="24" width="262" height="452" rx="26" fill="url(#acc-body)" />
      <rect x={x + 1.5} y="25.5" width="259" height="449" rx="25" fill="none" stroke="url(#acc-body-edge)" strokeWidth="2" />
      <rect x={x + 29} y="54" width="204" height="392" rx="12" fill="#2a0509" opacity={panelOpacity} />
    </>
  );
}

/** Left end: piano keys. */
function TrebleSide() {
  const step = 372 / KEYS;
  const keyHeight = step - 6;

  return (
    <svg viewBox="35 24 262 452" className="h-full w-full overflow-visible">
      <SideDefs />
      <g filter="url(#acc-body-shadow)">
        <SideBody x={35} panelOpacity={0.7} />
        {Array.from({ length: KEYS }, (_, i) => {
          const y = 64 + i * step;
          const hasBlackKey = i < KEYS - 1 && i % 7 !== 2 && i % 7 !== 6;
          return (
            <g key={i}>
              <rect x="74" y={y} width="184" height={keyHeight} rx="5" fill="url(#acc-key)" filter="url(#acc-part-shadow)" />
              <rect x="74" y={y + keyHeight - 4} width="184" height="4" rx="2" fill="#b7aea0" opacity="0.8" />
              {hasBlackKey && (
                <>
                  <rect x="196" y={y + keyHeight - 7} width="62" height="13" rx="3" fill="#1e2024" filter="url(#acc-part-shadow)" />
                  <line x1="200" y1={y + keyHeight - 4} x2="254" y2={y + keyHeight - 4} stroke="#5c606b" strokeWidth="1.2" strokeLinecap="round" />
                </>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Right end: brass bass buttons. */
function BassSide() {
  const radius = 22;

  return (
    <svg viewBox="703 24 262 452" className="h-full w-full overflow-visible">
      {/* Reuses the gradients/filters defined once in TrebleSide's <SideDefs />. */}
      <g filter="url(#acc-body-shadow)">
        <SideBody x={703} panelOpacity={0.45} />
        {Array.from({ length: BUTTON_ROWS * BUTTON_COLS }, (_, n) => {
          const cx = 772 + (n % BUTTON_COLS) * 62;
          const cy = 104 + Math.floor(n / BUTTON_COLS) * 96;
          return (
            <g key={n}>
              <circle cx={cx} cy={cy + 2} r={radius + 2.5} fill="#260609" opacity="0.65" />
              <circle cx={cx} cy={cy} r={radius} fill="url(#acc-brass)" filter="url(#acc-part-shadow)" />
              <circle cx={cx - 4} cy={cy - 5} r={radius * 0.45} fill="#fff7cc" opacity="0.45" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Bellows: stretched horizontally (preserveAspectRatio="none"); fold lines keep a constant stroke. */
function Bellows() {
  const foldWidth = 410 / FOLDS;

  return (
    <svg viewBox="295 34 410 432" preserveAspectRatio="none" className="h-full w-full">
      <defs>
        <linearGradient id="acc-fold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#141518" />
          <stop offset="22%" stopColor="#454952" />
          <stop offset="45%" stopColor="#7c828e" />
          <stop offset="68%" stopColor="#2c2f36" />
          <stop offset="100%" stopColor="#0d0e11" />
        </linearGradient>
        <linearGradient id="acc-moulding" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffe07d" />
          <stop offset="45%" stopColor="#d49b1a" />
          <stop offset="100%" stopColor="#7c5303" />
        </linearGradient>
      </defs>
      <rect x="295" y="42" width="410" height="416" fill="#111215" />
      {Array.from({ length: FOLDS }, (_, i) => {
        const x = 295 + i * foldWidth;
        const even = i % 2 === 0;
        return (
          <g key={i}>
            <rect x={x} y="46" width={foldWidth + 0.5} height="408" fill={even ? "url(#acc-fold)" : "#1b1d22"} opacity={even ? 1 : 0.95} />
            <line x1={x} y1="46" x2={x} y2="454" stroke="#000" strokeWidth="1.2" opacity="0.75" vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
      <rect x="295" y="34" width="410" height="12" fill="url(#acc-moulding)" />
      <rect x="295" y="454" width="410" height="12" fill="url(#acc-moulding)" />
    </svg>
  );
}

/**
 * Accordion driven by scroll `progress` (0 → 1), opening like the real instrument:
 * the ends keep their size and travel outwards while the bellows unfold between them.
 */
export function Accordion({ progress }: { progress: MotionValue<number> }) {
  const open = useTransform(progress, [0, 0.32], [0, 1], { clamp: true });

  const bellowsWidth = useTransform(
    open,
    (t) => `min(${CLOSED_BELLOWS_PX + (OPEN_BELLOWS_PX - CLOSED_BELLOWS_PX) * t}px, ${3 + (OPEN_BELLOWS_VW - 3) * t}vw)`,
  );
  // Ends tilt while pulled apart and settle in the drawing's ±2.2° pose once open.
  const leftRotate = useTransform(open, [0, 0.5, 1], [0, -4, -2.2]);
  const rightRotate = useTransform(open, [0, 0.5, 1], [0, 4, 2.2]);
  const glow = useTransform(open, [0, 1], [0.15, 0.45]);
  const filter = useTransform(glow, (g) => `drop-shadow(0 0 40px rgba(212,160,23,${g}))`);

  return (
    <motion.div style={{ height: HEIGHT, filter }} className="flex items-center justify-center" aria-hidden>
      <motion.div
        style={{ rotate: leftRotate, aspectRatio: `${SIDE.width} / ${SIDE.height}` }}
        className="relative z-10 h-full shrink-0"
      >
        <TrebleSide />
      </motion.div>

      <motion.div
        style={{ width: bellowsWidth, height: `${(BELLOWS_HEIGHT / SIDE.height) * 100}%` }}
        className="relative -mx-px shrink-0"
      >
        <Bellows />
        {/* Shadows cast by the ends onto the bellows (fixed width, not stretched). */}
        <div className="absolute inset-y-[3%] left-0 w-6 bg-gradient-to-r from-black/55 to-transparent" />
        <div className="absolute inset-y-[3%] right-0 w-6 bg-gradient-to-l from-black/55 to-transparent" />
      </motion.div>

      <motion.div
        style={{ rotate: rightRotate, aspectRatio: `${SIDE.width} / ${SIDE.height}` }}
        className="relative z-10 h-full shrink-0"
      >
        <BassSide />
      </motion.div>
    </motion.div>
  );
}
