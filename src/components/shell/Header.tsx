"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { ButtonLink } from "@/components/ui/Button";
import { TextButton, TextLink } from "@/components/ui/TextLink";
import { MEDIA, TRANSITION } from "@/lib/motion";
import { Logo } from "./Logo";
import { MobileMenu, type MobileMenuContact, type ShellLink } from "./MobileMenu";
import { WorkPanel } from "./WorkPanel";

export type HeaderProps = {
  /** Work, Services, Studio, Pricing or Brief. */
  links: ShellLink[];
  /** The lines of the full-screen menu: the header links plus Contact. */
  menuLinks: ShellLink[];
  cta: { label: string; href: string };
  contact: MobileMenuContact;
  /** Server-rendered content of the panel under "Work". */
  workPanel: React.ReactNode;
};

type Tone = "light" | "dark";

/* Layout facts from the spec (8.3): the bar is 72px tall on desktop and reads as 56px once compact. */
const DESKTOP_HEIGHT = 72;
const COMPACT_HEIGHT = 56;
const COMPACT_SHIFT = DESKTOP_HEIGHT - COMPACT_HEIGHT;
const COMPACT_AFTER = 24; // px of scroll
const HIDE_AFTER = 80; // px past the hero, under 1024px only

/** The tone of the top-most page block under the vertical centre of the header. */
function readTone(y: number): Tone {
  for (const element of document.elementsFromPoint(window.innerWidth / 2, y)) {
    // Only the page itself counts, not the header or anything floating above it.
    if (!element.closest("main, [data-site-footer]")) continue;
    // Every block carries data-tone; bare <main> (paper) is the only thing without it.
    return element.closest<HTMLElement>("[data-tone]")?.dataset.tone === "dark" ? "dark" : "light";
  }
  return "light";
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ links, menuLinks, cta, contact, workPanel }: HeaderProps) {
  const pathname = usePathname();
  const isDesktop = useMediaQuery(MEDIA.desktop);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // No tone in the server HTML: until this is set, shell.css picks the start state.
  const [tone, setTone] = useState<Tone | null>(null);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);

  // The menu remembers the path it was opened on, so any route change closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname && !isDesktop;
  // A route change that did not go through the sheet (browser Back) must not leave the old
  // path behind, or the menu would open by itself on the next visit to that path.
  if (menuPath !== null && menuPath !== pathname) setMenuPath(null);
  const closeMenu = useCallback(() => setMenuPath(null), []);

  // Widening the window past the desktop breakpoint closes the menu for good,
  // so it does not come back when the window is narrowed again.
  useEffect(() => {
    const desktop = window.matchMedia(MEDIA.desktop);
    const onChange = () => {
      if (desktop.matches) setMenuPath(null);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;

    const measure = () => {
      frame = 0;
      const header = headerRef.current;
      if (!header) return;
      const y = window.scrollY;
      setCompact(y > COMPACT_AFTER);
      // While the menu is open the page is inert and cannot be hit-tested.
      if (!menuOpen) setTone(readTone(header.offsetHeight / 2));

      const hero = document.querySelector("[data-hero]");
      const pastHero = hero ? hero.getBoundingClientRect().bottom < -HIDE_AFTER : y > HIDE_AFTER;
      if (y <= 0 || y < lastY) setHidden(false);
      else if (y > lastY && pastHero) setHidden(true);
      lastY = y;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    // Re-measured on every route change and when the menu closes.
  }, [pathname, menuOpen]);

  const activeHref = menuLinks.find((link) => isActive(pathname, link.href))?.href ?? null;
  const slim = compact && isDesktop;

  return (
    <>
      <motion.header
        ref={headerRef}
        data-header=""
        data-tone={tone ?? undefined}
        inert={menuOpen}
        initial={false}
        animate={{ y: hidden && !isDesktop && !menuOpen ? "-100%" : 0 }}
        transition={TRANSITION.base}
        onFocusCapture={() => setHidden(false)}
        className="fixed inset-x-0 top-0 z-(--z-header) h-(--header-h) text-fg transition-colors duration-(--dur-micro)"
      >
        {/* Compact plate and its hairline: transforms only, the layout height never changes. */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: compact ? 1 : 0, scaleY: slim ? COMPACT_HEIGHT / DESKTOP_HEIGHT : 1 }}
          transition={TRANSITION.base}
          className="absolute inset-0 origin-top bg-surface/92 transition-colors duration-(--dur-micro)"
        />
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: compact ? 1 : 0, y: slim ? -COMPACT_SHIFT : 0 }}
          transition={TRANSITION.base}
          className="absolute inset-x-0 bottom-0 h-px bg-hairline"
        />

        <motion.div
          initial={false}
          animate={{ y: slim ? -COMPACT_SHIFT / 2 : 0 }}
          transition={TRANSITION.base}
          className="relative mx-auto h-full w-full max-w-site"
        >
          <nav aria-label="Main" className="flex h-full items-center justify-between px-gutter">
            {/* The padding makes the tap target 44px tall around the 24px mark. */}
            <Link href="/" aria-label="Populique, home" className="-m-2.5 inline-flex p-2.5">
              <Logo className="h-6 w-auto lg:h-7" />
            </Link>

            <div className="hidden items-center gap-8 lg:flex">
              <ul className="flex items-center gap-8">
                {links.map((link) => {
                  const textLink = (
                    <TextLink
                      href={link.href}
                      aria-current={isActive(pathname, link.href) ? "page" : undefined}
                      className="type-small"
                    >
                      {link.label}
                    </TextLink>
                  );
                  return (
                    <li key={link.id}>
                      {link.id === "work" ? <WorkPanel link={textLink}>{workPanel}</WorkPanel> : textLink}
                    </li>
                  );
                })}
              </ul>
              <ButtonLink href={cta.href} size="md">
                {cta.label}
              </ButtonLink>
            </div>

            <TextButton
              ref={menuButtonRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuPath(pathname)}
              className="type-small min-h-11 lg:hidden"
            >
              Menu
            </TextButton>
          </nav>

          {/* Without JavaScript the "Menu" button cannot open anything: show the links as a row. */}
          <noscript>
            <ul className="type-small flex gap-6 bg-surface px-gutter py-3 lg:hidden">
              {links.map((link) => (
                <li key={link.id}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </noscript>
        </motion.div>
      </motion.header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        links={menuLinks}
        cta={cta}
        contact={contact}
        activeHref={activeHref}
        returnFocusRef={menuButtonRef}
      />
    </>
  );
}
