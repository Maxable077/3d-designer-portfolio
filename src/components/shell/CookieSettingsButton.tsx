"use client";

import { TextButton } from "@/components/ui/TextLink";
import { reopenCookieChoice } from "@/lib/cookie-consent";

/** Clears the stored choice, which opens the cookie banner again, and moves focus into it. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <TextButton
      type="button"
      onClick={() => {
        reopenCookieChoice();
        // The banner sits at the start of the page; it is in the DOM by the next frame.
        requestAnimationFrame(() =>
          document.querySelector<HTMLElement>("[data-cookie-banner] button")?.focus(),
        );
      }}
      className={className}
    >
      Cookie settings
    </TextButton>
  );
}
