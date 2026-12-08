// Motion tokens. Plain constants, no React: importable from server and client code.
// The CSS variables in globals.css (--dur-*, --ease-*) mirror these values; change both together.

type Bezier = [number, number, number, number]; // mutable tuple: framer-motion rejects readonly

export const DURATION = { micro: 0.2, base: 0.4, slow: 0.8, slower: 1.2 } as const; // seconds
export const EASE: { out: Bezier; inOut: Bezier } = {
  out: [0.22, 1, 0.36, 1], // entrances, hovers
  inOut: [0.65, 0, 0.35, 1], // things that move and stay on screen (menu, panels)
};
export const DISTANCE = { sm: 12, md: 16 } as const; // px
export const SCALE = { imageFrom: 1.08, imageHover: 1.03, press: 0.98, stackBehind: 0.95, heroMin: 0.94 } as const;
export const PARALLAX = { max: 0.06, default: 0.04 } as const; // fraction of own height
export const STAGGER = { tight: 0.04, base: 0.08, loose: 0.12, maxTotal: 0.6 } as const; // seconds
export const SPRING = {
  magnetic: { type: "spring", stiffness: 150, damping: 15, mass: 0.1 },
  settle: { type: "spring", stiffness: 120, damping: 20, mass: 0.6 },
} as const;
export const MAGNETIC = { strength: 0.2, maxOffset: 10 } as const; // px cap
export const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;
// restOpacity 0.62 keeps unfilled words at about 4.6:1 on paper. The offset is a mutable
// tuple (not `as const`): framer-motion's useScroll rejects readonly arrays.
export const FILL_TEXT: { restOpacity: number; offset: ["start 0.92", "center 0.6"] } = {
  restOpacity: 0.62,
  offset: ["start 0.92", "center 0.6"],
};
export const HOVER_INTENT = { open: 0.09, close: 0.18 } as const; // seconds
export const MEDIA = {
  desktop: "(min-width: 1024px)",
  // StickyStack: below 720px of height a full card no longer fits under the header.
  // The same condition is written out in globals.css (.sticky-stack-item).
  tallDesktop: "(min-width: 1024px) and (min-height: 720px)",
  finePointer: "(hover: hover) and (pointer: fine)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;
export const TRANSITION = {
  micro: { duration: DURATION.micro, ease: EASE.out },
  base: { duration: DURATION.base, ease: EASE.out },
  reveal: { duration: DURATION.slow, ease: EASE.out },
  image: { duration: DURATION.slower, ease: EASE.out },
  overlay: { duration: DURATION.base, ease: EASE.inOut },
} as const;

// Values the specification states in prose for single primitives. They live here so that
// no component hard-codes a number.
export const MAGNETIC_MAX_STRENGTH = 0.3;
export const DIM = { stack: 0.25, hero: 0.3 } as const; // opacity of the ink layer over a covered block
export const LINE_RISE = "105%"; // start offset of a masked text line
export const MARQUEE = { durationSec: 40 } as const; // one full loop
// ScrollProgress, scope "parent". Mutable tuple for the same reason as FILL_TEXT.offset.
export const PROGRESS_OFFSET: ["start 0.7", "end 0.7"] = ["start 0.7", "end 0.7"];
/** Applies a state at once, for hiding an element that is still below the viewport. */
export const INSTANT = { duration: 0 } as const;
