"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { MEDIA, VIEWPORT } from "@/lib/motion";

export type RevealState = "static" | "armed" | "shown";

// Safety net for content at the very end of the page: with a negative bottom margin an
// element close to the page end can never cross the trigger line, so it would stay hidden.
// One shared listener reveals whatever is inside the viewport once the page is fully scrolled
// (this also covers a page whose height changed after the element was armed).
const pageEndChecks = new Set<() => void>();

function runPageEndChecks() {
  const page = document.documentElement;
  if (window.scrollY + window.innerHeight < page.scrollHeight - 2) return;
  pageEndChecks.forEach((check) => check());
}

function addPageEndCheck(check: () => void): () => void {
  if (pageEndChecks.size === 0) {
    window.addEventListener("scroll", runPageEndChecks, { passive: true });
    window.addEventListener("resize", runPageEndChecks);
  }
  pageEndChecks.add(check);
  return () => {
    pageEndChecks.delete(check);
    if (pageEndChecks.size === 0) {
      window.removeEventListener("scroll", runPageEndChecks);
      window.removeEventListener("resize", runPageEndChecks);
    }
  };
}

/** Pixels by which a root margin pulls the bottom edge of the observed viewport up. */
function bottomInset(margin: string, viewportHeight: number): number {
  const parts = margin.trim().split(/\s+/);
  const bottom = parts.length >= 3 ? parts[2] : parts[0];
  const value = parseFloat(bottom);
  if (!Number.isFinite(value) || value >= 0) return 0;
  return bottom.endsWith("%") ? (-value / 100) * viewportHeight : -value;
}

/**
 * Default-visible reveal. The element is fully visible in the server HTML and on the first
 * client render ("static"). After hydration it may be hidden ("armed") only if it is still
 * completely below the viewport; it becomes "shown" once, when it scrolls into view.
 * Elements in or above the viewport at hydration, and all elements under reduced motion,
 * stay "static" forever.
 */
export function useReveal<T extends HTMLElement>(options?: {
  margin?: string;
}): { ref: React.RefObject<T | null>; state: RevealState } {
  const ref = useRef<T>(null);
  const [state, setState] = useState<RevealState>("static");
  const margin = options?.margin ?? VIEWPORT.margin;

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduced = window.matchMedia(MEDIA.reducedMotion);
    if (reduced.matches) return;

    let observer: IntersectionObserver | null = null;
    let removePageEndCheck: (() => void) | null = null;

    const stopWatching = () => {
      observer?.disconnect();
      observer = null;
      removePageEndCheck?.();
      removePageEndCheck = null;
      element.removeEventListener("focusin", show);
    };

    const show = () => {
      stopWatching();
      setState("shown");
    };

    // Measured one frame after mount, not in the effect body: on a client-side navigation
    // the router resets the scroll position in the same commit, after this effect has run.
    const frame = requestAnimationFrame(() => {
      const top = element.getBoundingClientRect().top;
      if (top < window.innerHeight) return;
      setState("armed");

      // An element at the very end of the page can never rise above a trigger line that sits
      // inside the viewport. If that is the case here, watch the full viewport instead.
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const topAtPageEnd = top + window.scrollY - maxScroll;
      const triggerLine = window.innerHeight - bottomInset(margin, window.innerHeight);
      const reachable = topAtPageEnd < triggerLine - 1;

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) show();
        },
        { rootMargin: reachable ? margin : "0px" },
      );
      observer.observe(element);
      // Keyboard focus can land inside before the block crosses the trigger line.
      element.addEventListener("focusin", show);
      removePageEndCheck = addPageEndCheck(() => {
        if (element.getBoundingClientRect().top < window.innerHeight) show();
      });
    });

    // Reduced motion switched on while waiting: show the content and stop.
    const onReducedChange = () => {
      if (!reduced.matches) return;
      cancelAnimationFrame(frame);
      stopWatching();
      setState("static");
    };
    reduced.addEventListener("change", onReducedChange);

    return () => {
      cancelAnimationFrame(frame);
      stopWatching();
      reduced.removeEventListener("change", onReducedChange);
    };
  }, [margin]);

  useLayoutEffect(() => {
    ref.current?.setAttribute("data-reveal", state);
  }, [state]);

  return { ref, state };
}
