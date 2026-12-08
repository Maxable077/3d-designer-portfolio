"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { TextButton, TextLink } from "@/components/ui/TextLink";
import { useCookieConsent } from "@/lib/cookie-consent";
import { DISTANCE, STAGGER, TRANSITION } from "@/lib/motion";
import { Logo } from "./Logo";

export type ShellLink = { id: string; label: string; href: string };

export type MobileMenuContact = {
  email: string;
  /** null while no booking URL is set: the link is then left out. */
  bookingHref: string | null;
  instagram: string;
  linkedin: string | null;
};

export type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  links: ShellLink[];
  cta: { label: string; href: string };
  contact: MobileMenuContact;
  /** The href of the current section, for aria-current. */
  activeHref: string | null;
  /** Receives focus again when the menu closes (the "Menu" button). */
  returnFocusRef: React.RefObject<HTMLElement | null>;
};

const BEHIND_SELECTOR = "#main, [data-site-footer], [data-action-bar]";
const FOCUSABLE_SELECTOR = "a[href], button:not([disabled])";

/**
 * Full-screen menu for phones and tablets. The dialog shell is always in the DOM
 * (so aria-controls resolves) and takes no space while it is empty.
 */
export function MobileMenu({
  open,
  onClose,
  links,
  cta,
  contact,
  activeHref,
  returnFocusRef,
}: MobileMenuProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const shell = shellRef.current;
    if (!shell) return;

    // The page behind is inert and does not scroll while the dialog is open.
    // Only elements that are not inert already are touched, so their own state survives.
    const behind = Array.from(document.querySelectorAll<HTMLElement>(BEHIND_SELECTOR)).filter(
      (element) => !element.inert,
    );
    behind.forEach((element) => {
      element.inert = true;
    });
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    shell.querySelector<HTMLElement>("button")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = shell.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = !shell.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const returnTarget = returnFocusRef.current;
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      behind.forEach((element) => {
        element.inert = false;
      });
      root.style.overflow = previousOverflow;
      returnTarget?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  // While the cookie choice is still open it lies over the bottom of the menu.
  // The bottom group then moves up by the room the banner takes, so the button stays in reach.
  const consent = useCookieConsent();
  const bannerOpen = open && consent === "pending";
  const [bannerRoom, setBannerRoom] = useState(0);

  useEffect(() => {
    if (!bannerOpen) return;
    const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
    if (!banner) return;
    const measure = () => {
      setBannerRoom(Math.max(0, Math.round(window.innerHeight - banner.getBoundingClientRect().top)));
    };
    // The observer reports once right after observe(), then on every size change.
    const observer = new ResizeObserver(measure);
    observer.observe(banner);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [bannerOpen]);

  const rise = reduceMotion ? 0 : DISTANCE.md;
  const bottomRoom = bannerOpen ? bannerRoom : 0;

  return (
    <div
      ref={shellRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      data-tone="dark"
      className="fixed inset-0 z-(--z-menu) empty:hidden lg:hidden"
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            key="sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION.overlay}
            // Following any link closes the menu, also when it leads to the current page.
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) onClose();
            }}
            className="flex h-dvh flex-col bg-surface text-fg"
          >
            <div className="flex h-(--header-h) shrink-0 items-center justify-between px-gutter">
              <Link href="/" aria-label="Populique, home" className="-m-2.5 inline-flex p-2.5">
                <Logo className="h-6 w-auto" />
              </Link>
              <TextButton type="button" onClick={onClose} className="type-small min-h-11">
                Close
              </TextButton>
            </div>

            {/* Only the large links scroll on a short screen: the button below stays in thumb reach. */}
            <nav
              aria-label="Main"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter"
            >
              {/* min-h-full centres the list while it fits; a longer list simply starts at the top and scrolls. */}
              <motion.ul
                initial="closed"
                animate="open"
                variants={{ closed: {}, open: { transition: { staggerChildren: STAGGER.tight } } }}
                className="flex min-h-full flex-col justify-center gap-1 py-6"
              >
                {links.map((link) => (
                  <motion.li
                    key={link.id}
                    variants={{
                      closed: { opacity: 0, y: rise },
                      open: { opacity: 1, y: 0, transition: TRANSITION.base },
                    }}
                  >
                    <Link
                      href={link.href}
                      aria-current={link.href === activeHref ? "page" : undefined}
                      // The padding makes each line a tap target of at least 48px.
                      className="type-h1 block py-1.5"
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>
            </nav>

            <div
              className="shrink-0 border-t border-hairline px-gutter pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
              style={bottomRoom > 0 ? { paddingBottom: bottomRoom + 16 } : undefined}
            >
              <ButtonLink href={cta.href} size="lg" fullWidth>
                {cta.label}
              </ButtonLink>
              {/* One wrapping row; every link is 44px high. */}
              <ul className="type-small mt-2 flex flex-wrap gap-x-6 text-fg-muted">
                <li>
                  <TextLink href={`mailto:${contact.email}`} className="min-h-11">
                    {contact.email}
                  </TextLink>
                </li>
                {contact.bookingHref ? (
                  <li>
                    <TextLink href={contact.bookingHref} className="min-h-11">
                      Book a call
                    </TextLink>
                  </li>
                ) : null}
                <li>
                  <TextLink href={contact.instagram} external className="min-h-11">
                    Instagram
                  </TextLink>
                </li>
                {contact.linkedin ? (
                  <li>
                    <TextLink href={contact.linkedin} external className="min-h-11">
                      LinkedIn
                    </TextLink>
                  </li>
                ) : null}
              </ul>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
