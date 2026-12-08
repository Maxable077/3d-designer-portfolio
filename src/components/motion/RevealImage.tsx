"use client";

import { motion } from "framer-motion";
import { INSTANT, SCALE, TRANSITION } from "@/lib/motion";
import { ASPECT_CLASS, cn, type AspectRatio } from "@/lib/utils";
import { useReveal } from "./useReveal";

export type RevealImageProps = {
  children: React.ReactNode; // one SmartImage or SmartVideo with fill
  ratio: AspectRatio; // from "@/lib/utils"
  rounded?: boolean; // default true: rounded-image
  hoverZoom?: boolean; // default false; inner scale to SCALE.imageHover on group hover (hover devices only)
  delay?: number;
  className?: string; // on the frame
};

export function RevealImage({
  children,
  ratio,
  rounded = true,
  hoverZoom = false,
  delay = 0,
  className,
}: RevealImageProps): React.JSX.Element {
  const { ref, state } = useReveal<HTMLDivElement>();
  const hidden = state === "armed";

  return (
    <motion.div
      ref={ref}
      // The fixed aspect ratio reserves the space: no layout shift.
      className={cn("group relative overflow-hidden", ASPECT_CLASS[ratio], rounded && "rounded-image", className)}
      data-reveal={state}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={hidden ? INSTANT : { ...TRANSITION.reveal, delay }}
    >
      <motion.div
        className="absolute inset-0"
        data-reveal-part=""
        initial={false}
        animate={{ scale: hidden ? SCALE.imageFrom : 1 }}
        transition={hidden ? INSTANT : { ...TRANSITION.image, delay }}
      >
        {hoverZoom ? (
          // Separate layer: the hover scale is CSS and must not fight the reveal transform.
          // `group-hover` only applies on hover-capable devices (Tailwind v4).
          <div
            className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-(--dur-slow) motion-safe:ease-(--ease-out) motion-safe:group-hover:scale-(--image-hover-scale)"
            style={{ "--image-hover-scale": SCALE.imageHover } as React.CSSProperties}
          >
            {children}
          </div>
        ) : (
          children
        )}
      </motion.div>
    </motion.div>
  );
}
