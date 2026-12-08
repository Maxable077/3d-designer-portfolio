"use client";

import { useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { PARALLAX, TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ScrollLink, type ScrollLinkOffset } from "./ScrollLink";
import { useDesktopMotion } from "./useMediaQuery";

export type ParallaxProps = {
  children: React.ReactNode;
  amount?: number; // default PARALLAX.default, clamped to PARALLAX.max
  className?: string;
};

const OFFSET: ScrollLinkOffset = ["start end", "end start"];
const CENTRE = 0.5; // progress at which the layer sits exactly in place

export function Parallax({ children, amount = PARALLAX.default, className }: ParallaxProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const active = useDesktopMotion();
  const shift = Math.min(Math.max(amount, 0), PARALLAX.max);

  // Rest value is the centre: y 0%, so the server HTML and the still variant carry no offset.
  const progress = useMotionValue(CENTRE);
  const y = useTransform(progress, [0, 1], [`${-shift * 100}%`, `${shift * 100}%`]);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      {/* Always positioned and full size, so a `fill` child measures against the same box
          with and without the transform. The extra scale gives the layer room to travel
          without showing an edge; it eases in so an image already in view does not jump. */}
      <motion.div
        className="relative h-full w-full"
        style={{ y }}
        initial={false}
        animate={{ scale: active ? 1 + 2 * shift : 1 }}
        transition={TRANSITION.reveal}
      >
        {children}
      </motion.div>
      {active ? <ScrollLink target={ref} offset={OFFSET} progress={progress} rest={CENTRE} /> : null}
    </div>
  );
}
