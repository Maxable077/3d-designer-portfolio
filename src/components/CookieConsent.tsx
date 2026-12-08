"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { saveCookieChoice, useCookieConsent } from "@/lib/cookie-consent";
import { DISTANCE, TRANSITION } from "@/lib/motion";

/**
 * Cookie choice. Exists only after hydration and only while no choice is stored
 * ("pending"), so it is never part of the server HTML. Not a modal: the page stays
 * usable. The mobile action bar waits until this is gone, so the two never overlap.
 */
export function CookieConsent() {
  const consent = useCookieConsent();
  const reduceMotion = useReducedMotion();
  const rise = reduceMotion ? 0 : DISTANCE.md;

  return (
    <AnimatePresence>
      {consent === "pending" ? (
        <motion.div
          key="cookie-choice"
          role="region"
          aria-label="Cookie choice"
          // The mobile menu measures this element to keep its last links above it.
          data-cookie-banner=""
          data-tone="light"
          initial={{ opacity: 0, y: rise }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: rise }}
          transition={TRANSITION.base}
          className="fixed inset-x-0 bottom-0 z-(--z-cookie) rounded-t-card bg-surface px-gutter pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-fg shadow-float md:inset-x-auto md:right-6 md:bottom-6 md:max-w-[26rem] md:rounded-card md:p-6"
        >
          <p className="type-small">
            We use cookies only to measure which ads lead to enquiries. You can say no and
            everything still works.{" "}
            <TextLink href="/privacy" variant="inline">
              Privacy policy
            </TextLink>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="secondary" size="md" onClick={() => saveCookieChoice("essential")}>
              Essential only
            </Button>
            <Button variant="secondary" size="md" onClick={() => saveCookieChoice("accepted")}>
              Accept
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
