"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MEDIA } from "@/lib/motion";

const getServerSnapshot = () => false;

/** Follows a media query. `false` on the server and during hydration. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// The positive form of MEDIA.reducedMotion: unlike its negation it is also false on the
// server, so an effect gated by it never starts before hydration.
const MOTION_ALLOWED = "(prefers-reduced-motion: no-preference)";

/** True only after hydration and only without a reduced-motion preference. */
export function useMotionAllowed(): boolean {
  return useMediaQuery(MOTION_ALLOWED);
}

/**
 * Gate for the pointer-driven and scroll-linked extras (magnetic, parallax, hero shrink):
 * desktop width, a fine pointer and no reduced-motion preference. `false` on the server.
 */
export function useDesktopMotion(): boolean {
  const desktop = useMediaQuery(MEDIA.desktop);
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const allowed = useMotionAllowed();
  return desktop && finePointer && allowed;
}
