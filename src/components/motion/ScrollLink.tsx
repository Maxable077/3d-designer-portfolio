"use client";

import { useEffect } from "react";
import { useMotionValueEvent, useScroll, type MotionValue } from "framer-motion";

export type ScrollLinkOffset = NonNullable<NonNullable<Parameters<typeof useScroll>[0]>["offset"]>;

type ScrollLinkProps = {
  /** Element whose travel through the viewport is tracked. Omit for the whole page. */
  target?: React.RefObject<HTMLElement | null>;
  offset?: ScrollLinkOffset;
  /** Receives the progress (0 to 1). The owner derives its transforms from this value. */
  progress: MotionValue<number>;
  /** Value put back when the link is removed (the still state). */
  rest: number;
  /**
   * Take over the scroll value as soon as the link starts, even when it is 0.
   * Without it the rest value stays until the first measured change.
   */
  syncOnStart?: boolean;
};

/**
 * Internal helper: renders nothing and pipes a scroll position into a motion value.
 * The primitives mount it only while their effect is allowed (desktop, motion not reduced),
 * so nothing listens to scroll on touch devices or under reduced motion, and the wrapped
 * DOM never changes shape. Scroll values go to motion values only, never to React state.
 */
export function ScrollLink({ target, offset, progress, rest, syncOnStart = false }: ScrollLinkProps): null {
  const { scrollYProgress } = useScroll({ target, offset });

  useMotionValueEvent(scrollYProgress, "change", (value) => progress.set(value));

  useEffect(() => {
    if (syncOnStart) progress.set(scrollYProgress.get());
    return () => progress.set(rest);
  }, [progress, rest, scrollYProgress, syncOnStart]);

  return null;
}
