"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { DIM, MEDIA, SCALE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useMediaQuery, useMotionAllowed } from "./useMediaQuery";

export type StickyStackProps = {
  items: React.ReactNode[]; // server-rendered cards
  className?: string;
  itemClassName?: string;
};

// Sticky positioning is CSS only, so it works without JS: `.sticky-stack-item` in globals.css
// applies from 1024px wide and 720px tall when motion is not reduced (MEDIA.tallDesktop).
// --stack-index and --stack-count are set inline per item.
const ITEM_CLASS = "sticky-stack-item";

/** Renders nothing; measures how far the next card has moved over this one while scrolling. */
function StackLink({
  itemRef,
  progress,
}: {
  itemRef: React.RefObject<HTMLDivElement | null>;
  progress: MotionValue<number>;
}): null {
  const { scrollY } = useScroll();

  const update = useCallback(() => {
    const item = itemRef.current;
    const next = item?.nextElementSibling;
    if (!item || !(next instanceof HTMLElement)) return;

    // Both wrappers are untransformed (the scale sits on an inner layer), so the rects are true.
    const own = item.getBoundingClientRect();
    const overlap = own.bottom - next.getBoundingClientRect().top;
    const step = parseFloat(getComputedStyle(next).top) - parseFloat(getComputedStyle(item).top);
    const travel = own.height - (Number.isFinite(step) ? step : 0);
    progress.set(travel > 0 ? Math.min(Math.max(overlap / travel, 0), 1) : 0);
  }, [itemRef, progress]);

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      progress.set(0);
    };
  }, [update, progress]);

  return null;
}

function StackItem({
  children,
  index,
  count,
  active,
  className,
}: {
  children: React.ReactNode;
  index: number;
  count: number;
  active: boolean;
  className?: string;
}): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const last = index === count - 1;

  // Rest value 0: scale 1 and no dim, which is also what the server HTML carries.
  const progress = useMotionValue(0);
  const scale = useTransform(progress, [0, 1], [1, SCALE.stackBehind]);
  const dim = useTransform(progress, [0, 1], [0, DIM.stack]);

  return (
    <div
      ref={ref}
      className={cn(ITEM_CLASS, className)}
      style={{ "--stack-index": index, "--stack-count": count } as React.CSSProperties}
    >
      <motion.div className="sticky-stack-layer relative isolate origin-top" style={{ scale }}>
        {children}
        {/* Decorative and empty; only added while the effect runs, so the server HTML has no hidden layer. */}
        {active && !last ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-(--z-raised) rounded-card bg-ink"
            style={{ opacity: dim }}
          />
        ) : null}
      </motion.div>
      {/* The last item is never covered, so it never scales. */}
      {active && !last ? <StackLink itemRef={ref} progress={progress} /> : null}
    </div>
  );
}

export function StickyStack({ items, className, itemClassName }: StickyStackProps): React.JSX.Element {
  const tallDesktop = useMediaQuery(MEDIA.tallDesktop);
  const allowed = useMotionAllowed();
  const active = tallDesktop && allowed;

  return (
    // On small or short screens and with reduced motion this is all there is: a plain vertical list.
    <div className={cn("flex flex-col gap-gap", className)}>
      {items.map((item, index) => (
        <StackItem key={index} index={index} count={items.length} active={active} className={itemClassName}>
          {item}
        </StackItem>
      ))}
    </div>
  );
}
