"use client";

import { Fragment, useMemo, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { FILL_TEXT } from "@/lib/motion";
import { ScrollLink } from "./ScrollLink";
import { useReveal } from "./useReveal";

export type ScrollFillTextProps = {
  text: string; // one sentence
  as?: "p" | "h2"; // default "p"
  className?: string; // normally type-statement
};

function FillWord({
  progress,
  index,
  total,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  children: string;
}): React.JSX.Element {
  // Each word owns an equal slice of the scroll range, in reading order.
  const opacity = useTransform(progress, [index / total, (index + 1) / total], [FILL_TEXT.restOpacity, 1]);
  // data-reveal-part: the print rule in globals.css puts every word back at full ink.
  return (
    <motion.span data-reveal-part="" style={{ opacity }}>
      {children}
    </motion.span>
  );
}

export function ScrollFillText({ text, as = "p", className }: ScrollFillTextProps): React.JSX.Element {
  // Only "armed" matters here: a sentence already in view at hydration stays plain, full ink.
  const { ref, state } = useReveal<HTMLElement>();
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  // Runs once: at full progress the sentence locks and the scroll link is removed.
  useMotionValueEvent(progress, "change", (value) => {
    if (value >= 1) setDone(true);
  });

  const filling = state !== "static" && !done;
  const Tag = as as "p";

  return (
    <Tag ref={ref as React.RefObject<HTMLParagraphElement | null>} className={className} data-reveal={state}>
      {filling
        ? // Inline spans with normal spaces: the words stay real text and wrap exactly as before.
          words.map((word, index) => (
            <Fragment key={index}>
              {index > 0 ? " " : null}
              <FillWord progress={progress} index={index} total={words.length}>
                {word}
              </FillWord>
            </Fragment>
          ))
        : text}
      {filling ? <ScrollLink target={ref} offset={FILL_TEXT.offset} progress={progress} rest={0} /> : null}
    </Tag>
  );
}
