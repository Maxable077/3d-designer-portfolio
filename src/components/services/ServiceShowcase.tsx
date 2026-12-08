"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { INSTANT, MEDIA, TRANSITION } from "@/lib/motion";
import { ASPECT_CLASS, cn } from "@/lib/utils";

export type ServiceShowcaseRatio = "4/5" | "4/3";

export type ServiceShowcaseItem = {
  /** Service id; also the React key. */
  id: string;
  /** Alt text of the example. Names the image in its row while the shared frame shows it. */
  alt: string;
  /** Optional line under the example, e.g. "Still from the Aurora Espresso film". */
  caption?: string;
  /** Frame ratio from 1024px: "4/5", or "4/3" for a wide still that a 4/5 crop would enlarge too far. */
  ratio: ServiceShowcaseRatio;
  /** Server-rendered `<SmartImage fill />` for the frame, or null without an example. */
  media: React.ReactNode;
  /** Server-rendered `<ServiceBlock />`. */
  block: React.ReactNode;
};

export type ServiceShowcaseProps = {
  items: ServiceShowcaseItem[];
  className?: string;
};

// The frame never grows taller than the space under the header, so the sticky
// image and its caption stay fully in view on short laptop screens.
function frameBox(ratio: ServiceShowcaseRatio): string {
  return cn(ASPECT_CLASS[ratio], "max-h-[calc(100svh_-_var(--header-h)_-_6rem)]");
}

const FRAME_SKIN = "relative overflow-hidden rounded-image";
const STICKY = "sticky top-[calc(var(--header-h)+2rem)]";
const CAPTION = "type-caption mt-3 text-fg-muted";

/**
 * The services index. Server HTML: one row per service, with its example beside
 * the text from 1024px, sticky inside its own row (under 1024px the block shows
 * its own inline image). After hydration, from 1024px, one shared sticky frame
 * takes the place of the row images and cross-fades to the example of the block
 * that crosses the viewport centre. Each example keeps the size and position it
 * has in its row, so nothing moves when the shared frame takes over.
 */
export function ServiceShowcase({ items, className }: ServiceShowcaseProps) {
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = useReducedMotion();
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const count = items.length;

  useEffect(() => {
    if (!desktop) return;
    const rows = rowRefs.current.slice(0, count);

    // The root is squeezed to a line at the viewport centre. The rows tile the
    // showcase without gaps, so the row on that line is the one nearest the centre.
    const observer = new IntersectionObserver(
      (entries) => {
        let hit = -1;
        for (const entry of entries) {
          if (entry.isIntersecting) hit = rows.indexOf(entry.target as HTMLDivElement);
        }
        if (hit !== -1) {
          setActive(hit);
          return;
        }
        // No row on the line: keep the current one. On the first report the
        // showcase is wholly below or above the centre, so start at that end.
        const first = rows[0];
        const below = !first || first.getBoundingClientRect().top > window.innerHeight / 2;
        setActive((current) => current ?? (below ? 0 : count - 1));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    for (const row of rows) {
      if (row) observer.observe(row);
    }
    return () => observer.disconnect();
  }, [desktop, count]);

  // Enhanced only once the first report is in: the shared frame mounts with the right image.
  const enhanced = desktop && active !== null;
  const fade = reducedMotion ? INSTANT : TRANSITION.reveal;
  // The shared frame reserves the tallest example, so no layer can reach past the showcase.
  const tallest: ServiceShowcaseRatio = items.some((item) => item.media && item.ratio === "4/5") ? "4/5" : "4/3";

  return (
    <div className={cn("relative", className)} data-enhanced={enhanced ? "" : undefined}>
      {enhanced ? (
        <div aria-hidden="true" className="grid-site pointer-events-none absolute inset-0">
          <div className="col-span-5">
            <div className={cn(STICKY, frameBox(tallest))}>
              {items.map((item, index) =>
                item.media ? (
                  <motion.div
                    key={item.id}
                    className="absolute inset-x-0 top-0"
                    initial={false}
                    animate={{ opacity: index === active ? 1 : 0 }}
                    transition={fade}
                  >
                    <div className={cn(frameBox(item.ratio), FRAME_SKIN)}>{item.media}</div>
                    {item.caption ? <p className={CAPTION}>{item.caption}</p> : null}
                  </motion.div>
                ) : null,
              )}
            </div>
          </div>
        </div>
      ) : null}

      {items.map((item, index) => (
        <div
          key={item.id}
          ref={(node) => {
            rowRefs.current[index] = node;
          }}
          className="grid-site"
        >
          <div className={cn("hidden lg:col-span-5 lg:block", index > 0 && "lg:pt-stack")}>
            {item.media ? (
              <figure className={STICKY}>
                {enhanced ? (
                  // Keeps the row's height and the image's description in place
                  // while the shared frame above shows the picture.
                  <div role="img" aria-label={item.alt} className={frameBox(item.ratio)} />
                ) : (
                  <div className={cn(frameBox(item.ratio), FRAME_SKIN)}>{item.media}</div>
                )}
                {item.caption ? (
                  <figcaption className={cn(CAPTION, enhanced && "opacity-0")}>{item.caption}</figcaption>
                ) : null}
              </figure>
            ) : null}
          </div>
          <div
            className={cn(
              "col-span-full lg:col-span-6 lg:col-start-7",
              index > 0 && "border-t border-hairline pt-stack",
              index < count - 1 && "pb-stack",
            )}
          >
            {item.block}
          </div>
        </div>
      ))}
    </div>
  );
}
