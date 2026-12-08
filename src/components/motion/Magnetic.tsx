"use client";

import { useEffect, useRef } from "react";
import { motion, useSpring } from "framer-motion";
import { MAGNETIC, MAGNETIC_MAX_STRENGTH, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useDesktopMotion } from "./useMediaQuery";

export type MagneticProps = {
  children: React.ReactElement; // one Button or ButtonLink
  strength?: number; // default MAGNETIC.strength, max MAGNETIC_MAX_STRENGTH
  className?: string; // wrapper, inline-block
};

const clampOffset = (value: number) => Math.min(Math.max(value, -MAGNETIC.maxOffset), MAGNETIC.maxOffset);

/** Allowed in two places only: the main button in the home hero and the closing block. */
export function Magnetic({ children, strength = MAGNETIC.strength, className }: MagneticProps): React.JSX.Element {
  const active = useDesktopMotion();
  const centre = useRef<{ x: number; y: number } | null>(null);
  const x = useSpring(0, SPRING.magnetic);
  const y = useSpring(0, SPRING.magnetic);
  const pull = Math.min(Math.max(strength, 0), MAGNETIC_MAX_STRENGTH);

  const release = () => {
    centre.current = null;
    x.set(0);
    y.set(0);
  };

  // Back to rest when the effect is switched off (window resized, reduced motion turned on).
  useEffect(() => {
    if (active) return;
    x.set(0);
    y.set(0);
  }, [active, x, y]);

  const handleEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    // Measured once per hover; the current spring offset is taken out so the centre is the rest position.
    const rect = event.currentTarget.getBoundingClientRect();
    centre.current = { x: rect.left + rect.width / 2 - x.get(), y: rect.top + rect.height / 2 - y.get() };
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const origin = centre.current;
    if (!origin) return;
    x.set(clampOffset((event.clientX - origin.x) * pull));
    y.set(clampOffset((event.clientY - origin.y) * pull));
  };

  return (
    <motion.div
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerEnter={active ? handleEnter : undefined}
      onPointerMove={active ? handleMove : undefined}
      onPointerLeave={active ? release : undefined}
      onBlur={active ? release : undefined}
    >
      {children}
    </motion.div>
  );
}
