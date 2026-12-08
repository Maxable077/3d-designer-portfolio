"use client";

import { useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { DIM, SCALE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ScrollLink, type ScrollLinkOffset } from "./ScrollLink";
import { useDesktopMotion } from "./useMediaQuery";

export type HeroShrinkProps = {
  children: React.ReactNode; // the whole hero block (the part that scales)
  tone?: "light" | "alt" | "dark"; // default "dark"
  className?: string; // on the outer wrapper
};

const OFFSET: ScrollLinkOffset = ["start start", "end start"];

export function HeroShrink({ children, tone = "dark", className }: HeroShrinkProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const active = useDesktopMotion();

  // Rest value 0: scale 1 and no dim, which is also what the server HTML carries.
  const progress = useMotionValue(0);
  const scale = useTransform(progress, [0, 1], [1, SCALE.heroMin]);
  const dim = useTransform(progress, [0, 1], [0, DIM.hero]);

  return (
    // The paper background shows as the side bands while the block shrinks.
    <div ref={ref} data-hero="" data-tone={tone} className={cn("relative bg-paper", className)}>
      {/* Only this layer transforms. Origin top centre keeps the top edge glued to the viewport. */}
      {/* `isolate` keeps the hero's own z-indexes inside, so the dim layer covers all of it. */}
      <motion.div className="relative isolate origin-top" style={{ scale }}>
        {children}
        {/* Decorative and empty; only added while the effect runs, so the server HTML has no hidden layer. */}
        {active ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-(--z-raised) rounded-b-section bg-ink"
            style={{ opacity: dim }}
          />
        ) : null}
      </motion.div>
      {active ? <ScrollLink target={ref} offset={OFFSET} progress={progress} rest={0} /> : null}
    </div>
  );
}
