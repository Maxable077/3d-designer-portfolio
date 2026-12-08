"use client";

import { motion } from "framer-motion";
import { DISTANCE, INSTANT, TRANSITION } from "@/lib/motion";
import { useReveal } from "./useReveal";

export type RevealProps = {
  children: React.ReactNode;
  as?: "div" | "section" | "article" | "li" | "span" | "p" | "figure" | "header" | "footer"; // default "div"
  variant?: "rise" | "fade"; // rise: opacity 0 to 1 and y DISTANCE.md to 0 · fade: opacity only
  delay?: number; // seconds, default 0
  className?: string;
  id?: string;
};

export function Reveal({
  children,
  as = "div",
  variant = "rise",
  delay = 0,
  className,
  id,
}: RevealProps): React.JSX.Element {
  const { ref, state } = useReveal<HTMLElement>();
  const hidden = state === "armed";
  // All listed tags share the same motion props; one cast keeps the JSX typed.
  const Tag = motion[as] as typeof motion.div;

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      id={id}
      className={className}
      data-reveal={state}
      // initial={false}: the server HTML carries the visible state.
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden && variant === "rise" ? DISTANCE.md : 0 }}
      transition={hidden ? INSTANT : { ...TRANSITION.reveal, delay }}
    >
      {children}
    </Tag>
  );
}
