"use client";

import { useEffect, useRef } from "react";
import { MEDIA } from "@/lib/motion";

/**
 * Switches the footer finale on or off. The effect itself is CSS positioning
 * (see shell.css); this only decides whether it is safe: a wide screen, a footer
 * that fits in the viewport (a taller one could never be read in full while
 * sticky) and no reduced-motion preference.
 */
export function FooterCurtain() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = marker.current?.closest("footer");
    if (!footer) return;

    const root = document.documentElement;
    const desktop = window.matchMedia(MEDIA.desktop);
    const reduced = window.matchMedia(MEDIA.reducedMotion);

    const update = () => {
      const on = desktop.matches && !reduced.matches && footer.offsetHeight <= window.innerHeight;
      root.toggleAttribute("data-footer-curtain", on);
    };

    const observer = new ResizeObserver(update);
    observer.observe(footer);
    window.addEventListener("resize", update);
    desktop.addEventListener("change", update);
    reduced.addEventListener("change", update);
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      desktop.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      root.removeAttribute("data-footer-curtain");
    };
  }, []);

  return <span ref={marker} hidden />;
}
