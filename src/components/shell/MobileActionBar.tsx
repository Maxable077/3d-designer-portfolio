"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { ButtonLink } from "@/components/ui/Button";
import { caseCta, MAIN_CTA } from "@/data/navigation";
import { useCookieConsent } from "@/lib/cookie-consent";
import { MEDIA, TRANSITION } from "@/lib/motion";

/** Pages that are the action themselves, or follow it. */
const WITHOUT_BAR = ["/contact", "/thank-you", "/book-a-call"];

function actionFor(pathname: string): { label: string; href: string } {
  const study = pathname.match(/^\/work\/([^/]+)\/?$/);
  return study ? caseCta(decodeURIComponent(study[1])) : MAIN_CTA;
}

/**
 * The one action on phones and tablets, fixed to the bottom. It waits until the
 * first screen is gone and steps aside for the cookie banner, for forms and for
 * the closing block (anything marked data-hide-action-bar).
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const consent = useCookieConsent();
  const isDesktop = useMediaQuery(MEDIA.desktop);

  const excluded = WITHOUT_BAR.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const enabled = !isDesktop && !excluded && consent !== "unknown";

  // Both facts come from one observer, keyed by path so a new page starts hidden.
  const [view, setView] = useState({ path: "", pastHero: false, blocked: false });
  const current = view.path === pathname ? view : { pastHero: false, blocked: false };
  const visible = enabled && consent !== "pending" && current.pastHero && !current.blocked;

  useEffect(() => {
    if (!enabled) return;
    const hero = document.querySelector("[data-hero]") ?? document.querySelector("main > :first-child");
    const blockers = new Set(document.querySelectorAll("[data-hide-action-bar]"));
    const inView = new Set<Element>();
    let heroInView = true;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroInView = entry.isIntersecting;
        if (blockers.has(entry.target)) {
          if (entry.isIntersecting) inView.add(entry.target);
          else inView.delete(entry.target);
        }
      }
      setView({ path: pathname, pastHero: !heroInView, blocked: inView.size > 0 });
    });
    if (hero) observer.observe(hero);
    blockers.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [enabled, pathname]);

  // No room is added to the page while the bar is up (that would change the document
  // height mid-scroll): the bar steps aside for every block it could cover, and the
  // footer keeps spare room at its end.

  // Not in the server HTML: the bar never shows on a first screen.
  if (!enabled) return null;

  const action = actionFor(pathname);

  return (
    <motion.div
      data-action-bar=""
      data-tone="light"
      inert={!visible}
      initial={{ y: "100%" }}
      animate={{ y: visible ? 0 : "100%" }}
      transition={TRANSITION.base}
      className="fixed inset-x-0 bottom-0 z-(--z-action-bar) border-t border-hairline bg-surface px-gutter pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-float lg:hidden"
    >
      <ButtonLink href={action.href} size="md" fullWidth>
        {action.label}
      </ButtonLink>
    </motion.div>
  );
}
