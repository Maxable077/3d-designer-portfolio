"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { DISTANCE, HOVER_INTENT, MEDIA, TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type WorkPanelProps = {
  /** The "Work" link itself: it always navigates to /work. */
  link: React.ReactNode;
  /** Server-rendered panel content: a plain list of study links. */
  children: React.ReactNode;
};

type Phase = "closed" | "open" | "closing";
type Playback = { stop: () => void };

/**
 * The small panel under "Work" (desktop header only). Opens on hover intent for
 * mouse users and through the chevron button for keyboard and touch. The panel
 * stays in the DOM and is `hidden` while closed.
 */
export function WorkPanel({ link, children }: WorkPanelProps) {
  const panelId = useId();
  const canHover = useMediaQuery(MEDIA.finePointer);
  const reduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<Phase>("closed");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isOpen = useRef(false);
  const isClosing = useRef(false);
  const openedByHover = useRef(false);
  const timer = useRef<number | null>(null);
  const playback = useRef<Playback[]>([]);

  // Motion values keep the server HTML free of a hidden state: they only leave
  // their resting values while the panel is being opened or closed.
  const opacity = useMotionValue(1);
  const y = useMotionValue(0);

  const clearTimer = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const show = useCallback(() => {
    clearTimer();
    if (isOpen.current) return;
    isOpen.current = true;
    playback.current.forEach((control) => control.stop());
    if (reduceMotion) {
      opacity.set(1);
      y.set(0);
    } else {
      // Re-opened in the middle of closing: carry on from where the panel is.
      if (!isClosing.current) {
        opacity.set(0);
        y.set(DISTANCE.sm);
      }
      playback.current = [animate(opacity, 1, TRANSITION.base), animate(y, 0, TRANSITION.base)];
    }
    isClosing.current = false;
    setPhase("open");
  }, [clearTimer, opacity, reduceMotion, y]);

  const hide = useCallback(
    (returnFocus = false) => {
      clearTimer();
      if (!isOpen.current) return;
      isOpen.current = false;
      openedByHover.current = false;
      if (returnFocus) toggleRef.current?.focus();
      playback.current.forEach((control) => control.stop());
      if (reduceMotion) {
        setPhase("closed");
        return;
      }
      isClosing.current = true;
      setPhase("closing");
      const fade = animate(opacity, 0, TRANSITION.micro);
      playback.current = [fade, animate(y, DISTANCE.sm, TRANSITION.micro)];
      fade.then(() => {
        // Ignore a fade that was interrupted by a newer open or close.
        if (isOpen.current || playback.current[0] !== fade) return;
        isClosing.current = false;
        setPhase("closed");
      });
    },
    [clearTimer, opacity, reduceMotion, y],
  );

  // Touch has no pointer-leave and does not always blur: a press outside closes the panel.
  useEffect(() => {
    if (phase !== "open") return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) hide();
    };
    // Opened by hover, focus is outside the wrapper: Escape must still close the panel.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [phase, hide]);

  useEffect(() => clearTimer, [clearTimer]);

  const open = phase === "open";

  return (
    <div
      ref={wrapperRef}
      className="flex items-center"
      onPointerEnter={(event) => {
        if (!canHover || event.pointerType !== "mouse") return;
        clearTimer();
        timer.current = window.setTimeout(() => {
          openedByHover.current = !isOpen.current;
          show();
        }, HOVER_INTENT.open * 1000);
      }}
      onPointerLeave={(event) => {
        if (!canHover || event.pointerType !== "mouse") return;
        clearTimer();
        timer.current = window.setTimeout(hide, HOVER_INTENT.close * 1000);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen.current) return;
        event.stopPropagation();
        hide(true);
      }}
      onClick={(event) => {
        // Following any link (the "Work" link or a study) closes the panel.
        if ((event.target as HTMLElement).closest("a")) hide();
      }}
    >
      {link}
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Show studies"
        onClick={() => {
          // Hover has usually opened the panel before the click lands: that click pins it open.
          if (isOpen.current && openedByHover.current) openedByHover.current = false;
          else if (isOpen.current) hide();
          else show();
        }}
        className="-mr-3.5 -ml-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-full"
      >
        <ChevronDown
          aria-hidden="true"
          size={16}
          strokeWidth={1.5}
          className={cn(
            "transition-transform duration-(--dur-micro) ease-(--ease-out)",
            open && "rotate-180",
          )}
        />
      </button>
      {/* Anchored to the header row (the nearest positioned ancestor), so it never leaves the viewport. */}
      <div id={panelId} hidden={phase === "closed"} className="absolute top-full right-gutter pt-2">
        <motion.div
          data-tone="light"
          style={{ opacity, y }}
          className={cn(
            "rounded-card bg-surface p-4 text-fg shadow-float",
            !open && "pointer-events-none",
          )}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
