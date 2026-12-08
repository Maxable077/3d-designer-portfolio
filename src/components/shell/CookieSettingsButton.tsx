"use client";

import { TextButton } from "@/components/ui/TextLink";
import { reopenCookieChoice } from "@/lib/cookie-consent";

/** Clears the stored choice, which opens the cookie banner again. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <TextButton type="button" onClick={reopenCookieChoice} className={className}>
      Cookie settings
    </TextButton>
  );
}
