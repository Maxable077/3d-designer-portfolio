"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import { Plus } from "lucide-react";
import { DURATION, EASE, MEDIA } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type DisclosureProps = {
  title: React.ReactNode; // content of the summary
  children: React.ReactNode; // panel content, always in the HTML
  defaultOpen?: boolean; // default false
  headingLevel?: 2 | 3 | 4; // default 3; the title is wrapped in this heading inside <summary>
  className?: string;
  onToggle?: (open: boolean) => void;
};

type Playback = ReturnType<typeof animate>;

/**
 * Native <details>/<summary>: the text is in the HTML, find-in-page opens it, the state is
 * announced and it works without JavaScript. After hydration the toggle is animated; with
 * reduced motion the browser's own instant toggle is left alone.
 */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
  headingLevel = 3,
  className,
  onToggle,
}: DisclosureProps): React.JSX.Element {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const playback = useRef<Playback | null>(null);
  const wanted = useRef(defaultOpen); // the state last asked for (leads the DOM while closing)
  const reported = useRef(defaultOpen);

  const report = (open: boolean) => {
    if (reported.current === open) return;
    reported.current = open;
    onToggle?.(open);
  };

  useEffect(
    () => () => {
      const running = playback.current;
      playback.current = null;
      running?.stop();
    },
    [],
  );

  const handleSummaryClick = (event: React.MouseEvent<HTMLElement>) => {
    const details = detailsRef.current;
    const panel = panelRef.current;
    if (!details || !panel) return;
    if (window.matchMedia(MEDIA.reducedMotion).matches) return; // native toggle

    event.preventDefault();
    // At rest the DOM is the truth (it may have been toggled before hydration); while an
    // animation runs, the last request is.
    const running = playback.current;
    const opening = running ? !wanted.current : !details.open;
    running?.stop();
    wanted.current = opening;
    report(opening);

    // Start from where the panel is now, so a click during the animation reverses smoothly.
    const from = details.open ? panel.offsetHeight : 0;
    if (opening) {
      if (!details.open) panel.style.opacity = "0";
      details.open = true;
      delete details.dataset.closing;
    } else {
      // <details> stays open until the panel has closed; this flag turns the icon back at once.
      details.dataset.closing = "";
    }
    // Clipped only while moving: at rest nothing may cut off a focus ring inside the panel.
    panel.style.overflow = "hidden";
    panel.style.height = `${from}px`;
    const to = opening ? panel.scrollHeight : 0;

    // Height is the one sanctioned layout animation: opening content must push the page.
    const run = animate(
      panel,
      { height: [from, to], opacity: opening ? 1 : 0 },
      { duration: DURATION.base, ease: EASE.out },
    );
    playback.current = run;
    run.then(() => {
      if (playback.current !== run) return; // superseded by a newer click
      playback.current = null;
      if (!opening) {
        details.open = false;
        delete details.dataset.closing;
      }
      panel.style.height = "";
      panel.style.opacity = "";
      panel.style.overflow = "";
    });
  };

  // Changes that did not come through the click handler: reduced motion, find-in-page.
  const handleToggle = (event: React.SyntheticEvent<HTMLDetailsElement>) => {
    if (playback.current) return;
    const open = event.currentTarget.open;
    wanted.current = open;
    report(open);
  };

  const HeadingTag = `h${headingLevel}` as "h2" | "h3" | "h4";

  return (
    <details
      ref={detailsRef}
      open={defaultOpen}
      onToggle={handleToggle}
      className={cn("border-b border-hairline", className)}
    >
      <summary
        onClick={handleSummaryClick}
        className="flex min-h-14 w-full cursor-pointer list-none items-center justify-between gap-6 py-4 [&::-webkit-details-marker]:hidden"
      >
        <HeadingTag className="type-h4">{title}</HeadingTag>
        <Plus
          aria-hidden="true"
          size={20}
          strokeWidth={1.5}
          className="shrink-0 transition-transform duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none [details[open]:not([data-closing])_&]:rotate-45"
        />
      </summary>
      <div ref={panelRef}>
        <div className="pb-6">{children}</div>
      </div>
    </details>
  );
}
