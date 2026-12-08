"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { TextLink } from "@/components/ui/TextLink";
import { CONTACT_EMAIL } from "@/lib/site";

// `retry` is the recovery callback of this Next.js version (see the error.md file convention).
export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  // For the browser console and error tooling only: visitors never see the error text.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageHero
      size="compact"
      tone="light"
      className="min-h-[60svh]"
      titleLines={["Something went wrong on our side."]}
      actions={<Button onClick={() => retry()}>Try again</Button>}
      meta={
        <p>
          Or email us at{" "}
          <TextLink href={`mailto:${CONTACT_EMAIL}`} variant="inline">
            {CONTACT_EMAIL}
          </TextLink>
          .
        </p>
      }
    />
  );
}
