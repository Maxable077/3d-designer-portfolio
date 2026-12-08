"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { INSTANT, LINE_RISE, STAGGER, TRANSITION } from "@/lib/motion";
import { useReveal } from "./useReveal";

export type RevealTextProps = {
  text: string; // plain string, no markup
  as?: "h2" | "h3" | "p" | "span"; // default "h2" (never h1: the first-screen heading is CSS only)
  className?: string; // the type-* class
  delay?: number;
  id?: string;
};

/** Reads the rendered lines of a plain text element: words grouped by their top position. */
function measureLines(element: HTMLElement): string[] | null {
  const node = element.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE || element.childNodes.length !== 1) return null;

  const range = document.createRange();
  const lines: string[] = [];
  let lineTop: number | null = null;

  for (const match of (node.textContent ?? "").matchAll(/\S+/g)) {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const rect = range.getClientRects()[0];
    if (!rect) continue;
    if (lineTop === null || Math.abs(rect.top - lineTop) > rect.height / 2) {
      lines.push(match[0]);
      lineTop = rect.top;
    } else {
      lines[lines.length - 1] += ` ${match[0]}`;
    }
  }

  return lines.length > 0 ? lines : null;
}

export function RevealText({ text, as = "h2", className, delay = 0, id }: RevealTextProps): React.JSX.Element {
  const { ref, state } = useReveal<HTMLElement>();
  const [measured, setMeasured] = useState<{ text: string; lines: string[] } | null>(null);
  const [done, setDone] = useState(false);

  const lines = measured !== null && measured.text === text ? measured.lines : null;
  const armed = state === "armed";
  const needsMeasure = armed && lines === null;

  // Lines can only be read from the plain text, so measuring happens while the element is
  // still unsplit (and still below the viewport).
  useEffect(() => {
    if (!needsMeasure) return;
    const element = ref.current;
    if (!element) return;
    const frame = requestAnimationFrame(() => {
      const next = measureLines(element);
      if (next) setMeasured({ text, lines: next });
    });
    return () => cancelAnimationFrame(frame);
  }, [needsMeasure, ref, text]);

  // Until the reveal has run, a new width or a late font means new line breaks.
  useEffect(() => {
    if (!armed) return;
    let active = true;
    const reset = () => {
      if (active) setMeasured(null);
    };
    window.addEventListener("resize", reset);
    document.fonts?.ready.then(reset);
    return () => {
      active = false;
      window.removeEventListener("resize", reset);
    };
  }, [armed]);

  const Tag = as as "h2";
  const tagRef = ref as React.RefObject<HTMLHeadingElement | null>;
  const split = lines !== null && !done && state !== "static";

  if (!split) {
    return (
      <Tag ref={tagRef} id={id} className={className} data-reveal={state}>
        {text}
      </Tag>
    );
  }

  const shown = state === "shown";
  const lastLine = lines.length - 1;

  return (
    <Tag ref={tagRef} id={id} className={className} data-reveal={state}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {lines.map((line, index) => (
          // The padding and negative margin keep descenders inside the mask.
          <span key={index} className="-mb-[0.12em] block overflow-clip pb-[0.12em]">
            <motion.span
              className="block"
              data-reveal-part=""
              initial={false}
              animate={{ y: shown ? "0%" : LINE_RISE }}
              transition={
                shown
                  ? { ...TRANSITION.reveal, delay: delay + Math.min(index * STAGGER.base, STAGGER.maxTotal) }
                  : INSTANT
              }
              onAnimationComplete={
                // After the last line has risen, the plain text returns so wrapping stays natural.
                shown && index === lastLine ? () => setDone(true) : undefined
              }
            >
              {line}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
