"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { TextButton } from "@/components/ui/TextLink";
import { INSTANT, TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type LightboxSlide = {
  src: string; // the original file: the link target without JavaScript
  caption: string;
  width: number; // real pixel size of the file, the upper limit for display
  height: number;
  image: React.ReactNode; // a server-rendered <SmartImage fill … />
};

export type LightboxProps = {
  slides: LightboxSlide[];
  children: React.ReactNode; // server-rendered figures; links carry data-lightbox-index
  className?: string;
};

// Everything behind the viewer except the cookie banner, which keeps working on its own.
const BEHIND_SELECTOR = "#main, [data-site-footer], [data-action-bar], [data-header]";

const ROUND_BUTTON =
  "inline-flex size-11 items-center justify-center rounded-full border border-field text-fg transition-colors duration-(--dur-micro) hover:border-fg";

export function Lightbox({ slides, children, className }: LightboxProps) {
  const [index, setIndex] = useState<number | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  // One listener for all figures. A modified click keeps the browser default (open the file).
  function handleClick(event: React.MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-lightbox-index]");
    if (!link) return;
    const target = Number(link.dataset.lightboxIndex);
    if (!Number.isInteger(target) || !slides[target]) return;
    event.preventDefault();
    triggerRef.current = link;
    setPortalReady(true);
    setIndex(target);
  }

  function step(direction: 1 | -1) {
    setIndex((current) => (current === null ? current : (current + direction + slides.length) % slides.length));
  }

  return (
    <>
      <div className={className} onClick={handleClick}>
        {children}
      </div>
      {portalReady
        ? createPortal(
            <AnimatePresence>
              {index !== null ? (
                <LightboxDialog
                  key="lightbox"
                  slides={slides}
                  index={index}
                  returnFocusTo={triggerRef}
                  onClose={() => setIndex(null)}
                  onStep={step}
                />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}

type LightboxDialogProps = {
  slides: LightboxSlide[];
  index: number;
  returnFocusTo: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onStep: (direction: 1 | -1) => void;
};

function LightboxDialog({ slides, index, returnFocusTo, onClose, onStep }: LightboxDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const slide = slides[index];
  const many = slides.length > 1;

  // While open: the page behind is inert and does not scroll. Released as soon as closing
  // starts (not after the fade), so focus can go back to the link that opened the viewer.
  useEffect(() => {
    if (!isPresent) return;
    const trigger = returnFocusTo.current;
    const root = document.documentElement;
    // Only elements that are not inert already are touched, so their own state survives.
    const behind = Array.from(document.querySelectorAll<HTMLElement>(BEHIND_SELECTOR)).filter(
      (element) => !element.inert,
    );
    const previousOverflow = root.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;

    behind.forEach((element) => {
      element.inert = true;
    });
    root.style.overflow = "hidden";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    closeRef.current?.focus();

    return () => {
      behind.forEach((element) => {
        element.inert = false;
      });
      root.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      trigger?.focus({ preventScroll: true });
    };
  }, [isPresent, returnFocusTo]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (many && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      onStep(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (event.key !== "Tab") return;
    // Focus trap: Tab cycles through the buttons of the viewer.
    const dialog = dialogRef.current;
    if (!dialog) return;
    const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
    if (buttons.length === 0) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      data-tone="dark"
      tabIndex={-1}
      className={cn(
        "fixed inset-x-0 top-0 z-(--z-lightbox) flex h-dvh flex-col bg-surface text-fg",
        !isPresent && "pointer-events-none",
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reducedMotion ? INSTANT : TRANSITION.overlay}
      onKeyDown={handleKeyDown}
    >
      <div className="flex shrink-0 items-center justify-between gap-4 px-gutter py-3">
        <p className="type-caption text-fg-muted">
          {many ? `Image ${index + 1} of ${slides.length}` : "Image"}
        </p>
        {/* No text colour here: cn() would read it as a replacement for "text-link" and drop that class. */}
        <TextButton ref={closeRef} onClick={onClose} className="type-button min-h-11">
          Close
          <X aria-hidden="true" size={20} strokeWidth={1.5} />
        </TextButton>
      </div>

      {/* The stage is a size container: the frame fits both directions and stops at the real pixel size. */}
      <div
        className="mx-gutter flex min-h-0 flex-1 items-center justify-center [container-type:size]"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          key={slide.src}
          className="relative"
          style={{
            width: `min(100cqw, ${slide.width}px, calc(100cqh * ${slide.width} / ${slide.height}))`,
            aspectRatio: `${slide.width} / ${slide.height}`,
          }}
        >
          {slide.image}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-6 px-gutter py-3">
        <p className="type-caption flex min-h-11 items-center text-fg" aria-live="polite">
          {slide.caption}
        </p>
        {many ? (
          <div className="flex shrink-0 gap-2">
            <button type="button" aria-label="Previous image" onClick={() => onStep(-1)} className={ROUND_BUTTON}>
              <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.5} />
            </button>
            <button type="button" aria-label="Next image" onClick={() => onStep(1)} className={ROUND_BUTTON}>
              <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
