"use client";

import { useCallback, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { PROGRESS_OFFSET } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ScrollLink } from "./ScrollLink";
import { useMotionAllowed } from "./useMediaQuery";

export type ScrollProgressProps = {
  axis?: "x" | "y"; // default "y"
  scope?: "parent" | "page"; // default "parent": progress of the parent element through the viewport
  className?: string; // on the track (a 1px hairline)
};

export function ScrollProgress({ axis = "y", scope = "parent", className }: ScrollProgressProps): React.JSX.Element {
  const parentRef = useRef<HTMLElement | null>(null);
  // A callback ref runs during commit, so the parent is known before the scroll link starts.
  const trackRef = useCallback((node: HTMLDivElement | null) => {
    parentRef.current = node?.parentElement ?? null;
  }, []);

  const active = useMotionAllowed();

  // Rest value 1: the server HTML and the still variant show a complete line.
  const progress = useMotionValue(1);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className={cn("relative bg-hairline", axis === "y" ? "h-full w-px" : "h-px w-full", className)}
    >
      <motion.div
        className={cn("absolute inset-0 bg-fg", axis === "y" ? "origin-top" : "origin-left")}
        style={axis === "y" ? { scaleY: progress } : { scaleX: progress }}
      />
      {active ? (
        <ScrollLink
          target={scope === "parent" ? parentRef : undefined}
          offset={scope === "parent" ? PROGRESS_OFFSET : undefined}
          progress={progress}
          rest={1}
          syncOnStart
        />
      ) : null}
    </div>
  );
}
