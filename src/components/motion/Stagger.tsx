"use client";

import { motion, type Variants } from "framer-motion";
import { DISTANCE, INSTANT, STAGGER, TRANSITION } from "@/lib/motion";
import { useReveal } from "./useReveal";

export type StaggerProps = {
  children: React.ReactNode; // contains StaggerItem elements
  as?: "div" | "ul" | "ol" | "dl" | "section"; // default "div"
  stagger?: number; // default STAGGER.base
  delay?: number;
  className?: string;
};

export type StaggerItemProps = {
  children: React.ReactNode;
  as?: "div" | "li" | "article" | "figure"; // default "div"
  className?: string;
};

const itemVariants: Variants = {
  armed: { opacity: 0, y: DISTANCE.md, transition: INSTANT },
  visible: { opacity: 1, y: 0, transition: TRANSITION.reveal },
};

export function Stagger({
  children,
  as = "div",
  stagger = STAGGER.base,
  delay = 0,
  className,
}: StaggerProps): React.JSX.Element {
  const { ref, state } = useReveal<HTMLElement>();
  const Tag = motion[as] as typeof motion.div;

  // The parent animates nothing itself; it only times its items (in DOM order).
  const variants: Variants = {
    armed: { transition: INSTANT },
    visible: {
      transition: {
        // The step shrinks for long lists so the last item never starts later than maxTotal.
        delayChildren: (index: number, total: number) =>
          delay + index * Math.min(stagger, total > 1 ? STAGGER.maxTotal / (total - 1) : 0),
      },
    },
  };

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      data-reveal={state}
      // initial={false}: the server HTML carries the visible state, for the items as well.
      initial={false}
      animate={state === "armed" ? "armed" : "visible"}
      variants={variants}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({ children, as = "div", className }: StaggerItemProps): React.JSX.Element {
  const Tag = motion[as] as typeof motion.div;

  return (
    // data-reveal-part: the print rule in globals.css resets every animated child.
    <Tag className={className} data-reveal-part="" variants={itemVariants}>
      {children}
    </Tag>
  );
}
