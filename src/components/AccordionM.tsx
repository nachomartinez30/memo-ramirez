"use client";

import { Fragment, useId } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/*
 * Letter "M" drawn as an accordion: red ends as the legs, the bellows as the central V.
 * Split into three SVGs (left leg, bellows, right leg) so it can open on scroll like the
 * hero accordion: the legs travel outwards while the V-shaped bellows stretch between them.
 * Sized in `em` so it matches the surrounding text and sits on its baseline.
 * Gradient/filter ids are made unique per instance with useId.
 */

// Drawing coordinates: legs x 38→160 and 440→562, bellows x 150→450, everything y 38→442.
const VIEW_Y = 38;
const VIEW_H = 404;
const GLYPH_EM = 0.7; // cap height of the display font
const em = (units: number) => (units / VIEW_H) * GLYPH_EM;
const LEG_EM = em(130);
const OVERLAP_EM = em(10);
const BELLOWS_CLOSED_EM = em(300);
const BELLOWS_OPEN_EM = BELLOWS_CLOSED_EM * 2.6;

const KEY_Y = [72, 110, 148, 186, 224, 262, 300, 338, 376];
const BLACK_KEY_Y = [99, 137, 213, 251, 289, 365];
const BUTTON_ROWS_Y = [108, 156, 204, 252, 300, 348];

// Left half of the bellows; the right half mirrors it around x = 300.
const LEFT_FOLDS = [
  "150,70 175,112 175,233 150,195",
  "175,112 200,153 200,271 175,233",
  "200,153 225,195 225,310 200,271",
  "225,195 250,236 250,348 225,310",
  "250,236 275,278 275,387 250,348",
  "275,278 300,320 300,425 275,387",
];
const RIGHT_FOLDS = [
  "300,320 325,278 325,387 300,425",
  "325,278 350,236 350,348 325,387",
  "350,236 375,195 375,310 350,348",
  "375,195 400,153 400,271 375,310",
  "400,153 425,112 425,233 400,271",
  "425,112 450,70 450,195 425,233",
];

type Ids = { id: (name: string) => string; url: (name: string) => string };

function Defs({ id }: Pick<Ids, "id">) {
  return (
    <defs>
      <linearGradient id={id("body")} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c42032" />
        <stop offset="50%" stopColor="#8b111e" />
        <stop offset="100%" stopColor="#4e060e" />
      </linearGradient>
      <linearGradient id={id("gold")} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffe68c" />
        <stop offset="45%" stopColor="#d49b1a" />
        <stop offset="100%" stopColor="#7c5303" />
      </linearGradient>
      <linearGradient id={id("key")} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#fffdf9" />
        <stop offset="75%" stopColor="#efe9df" />
        <stop offset="100%" stopColor="#c9bfb0" />
      </linearGradient>
      <linearGradient id={id("fold-light")} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#2a2d34" />
        <stop offset="40%" stopColor="#7f8693" />
        <stop offset="100%" stopColor="#1a1c21" />
      </linearGradient>
      <linearGradient id={id("fold-dark")} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#0d0e11" />
        <stop offset="50%" stopColor="#353840" />
        <stop offset="100%" stopColor="#090a0c" />
      </linearGradient>
      <filter id={id("shadow")} x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000" floodOpacity="0.38" />
      </filter>
    </defs>
  );
}

const svgClass = "block h-full overflow-visible";

function LeftLeg({ url }: Pick<Ids, "url">) {
  return (
    <svg viewBox={`34 ${VIEW_Y} 130 ${VIEW_H}`} className={svgClass}>
      <g filter={url("shadow")}>
        <rect x="38" y="42" width="122" height="396" rx="18" fill={url("body")} />
        <rect x="39" y="43" width="120" height="394" rx="17" fill="none" stroke={url("gold")} strokeWidth="3" />
        <rect x="52" y="64" width="90" height="352" rx="8" fill="#230408" />
        <g fill={url("key")}>
          {KEY_Y.map((y) => (
            <rect key={y} x="58" y={y} width="78" height="32" rx="3" />
          ))}
        </g>
        <g fill="#191b20">
          {BLACK_KEY_Y.map((y) => (
            <rect key={y} x="92" y={y} width="44" height="14" rx="2" />
          ))}
        </g>
      </g>
    </svg>
  );
}

function RightLeg({ url }: Pick<Ids, "url">) {
  return (
    <svg viewBox={`436 ${VIEW_Y} 130 ${VIEW_H}`} className={svgClass}>
      <g filter={url("shadow")}>
        <rect x="440" y="42" width="122" height="396" rx="18" fill={url("body")} />
        <rect x="441" y="43" width="120" height="394" rx="17" fill="none" stroke={url("gold")} strokeWidth="3" />
        <rect x="458" y="64" width="88" height="352" rx="8" fill="#230408" opacity="0.45" />
        <g fill={url("gold")}>
          {BUTTON_ROWS_Y.flatMap((cy) => [
            <circle key={`${cy}-l`} cx="481" cy={cy} r="13" />,
            <circle key={`${cy}-r`} cx="523" cy={cy} r="13" />,
          ])}
          <circle cx="481" cy="388" r="10" />
          <circle cx="523" cy="388" r="10" />
        </g>
      </g>
    </svg>
  );
}

/** Stretched horizontally (preserveAspectRatio="none"); the gold edges keep a constant stroke. */
function Bellows({ id, url }: Ids) {
  return (
    <svg viewBox={`150 ${VIEW_Y} 300 ${VIEW_H}`} preserveAspectRatio="none" className={`${svgClass} w-full`}>
      <Defs id={id} />
      <polygon points="150,70 300,320 450,70 450,195 300,425 150,195" fill="#111215" />
      {[...LEFT_FOLDS, ...RIGHT_FOLDS].map((points, i) => (
        <polygon key={points} points={points} fill={url(i % 2 ? "fold-dark" : "fold-light")} />
      ))}
      {["150,70 300,320 450,70", "150,195 300,425 450,195"].map((points) => (
        <polyline
          key={points}
          points={points}
          fill="none"
          stroke={url("gold")}
          strokeWidth="5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/** Accordion-shaped "M" that opens as `open` goes from 0 to 1. */
export function AccordionM({ open }: { open: MotionValue<number> }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `m-${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const bellowsWidth = useTransform(
    open,
    (t) => `${BELLOWS_CLOSED_EM + (BELLOWS_OPEN_EM - BELLOWS_CLOSED_EM) * t}em`,
  );
  const leftRotate = useTransform(open, [0, 0.5, 1], [0, -5, -2.2]);
  const rightRotate = useTransform(open, [0, 0.5, 1], [0, 5, 2.2]);

  return (
    <span
      aria-hidden
      className="mx-[0.03em] inline-flex align-baseline"
      style={{ height: `${GLYPH_EM}em` }}
    >
      <motion.span style={{ rotate: leftRotate, width: `${LEG_EM}em` }} className="relative z-10 block h-full origin-right">
        <LeftLeg url={url} />
      </motion.span>
      <motion.span style={{ width: bellowsWidth, marginInline: `-${OVERLAP_EM}em` }} className="block h-full">
        <Bellows id={id} url={url} />
      </motion.span>
      <motion.span style={{ rotate: rightRotate, width: `${LEG_EM}em` }} className="relative z-10 block h-full origin-left">
        <RightLeg url={url} />
      </motion.span>
    </span>
  );
}

/**
 * A word whose "M" letters are accordion Ms that open with scroll `progress`,
 * on the same timing as the hero accordion. Screen readers get the plain word.
 */
export function AccordionWord({ text, progress }: { text: string; progress: MotionValue<number> }) {
  const open = useTransform(progress, [0, 0.32], [0, 1], { clamp: true });

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="whitespace-nowrap">
        {text.split(/(M)/).map((part, i) =>
          part === "M" ? <AccordionM key={i} open={open} /> : <Fragment key={i}>{part}</Fragment>,
        )}
      </span>
    </>
  );
}
