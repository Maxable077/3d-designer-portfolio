import { WHAT_HAPPENS_NEXT_STEPS } from "@/components/contact/WhatHappensNext";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { bookingCta, WORK_CTA } from "@/data/navigation";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("thankYou");

// Static and the same for everyone: no personal data and no conversion call here.
export default function ThankYouPage() {
  const booking = bookingCta();

  return (
    <>
      <PageHero
        size="compact"
        label="Brief received"
        titleLines={["Thank you.", "Your brief is in."]}
        intro="It has landed in our inbox. You will get a reply by email."
      />
      <Section spaceTop="none" aria-labelledby="thank-you-next">
        <Container>
          <div data-no-closing-cta className="max-w-text">
            <Heading level={2} size="h3" id="thank-you-next">
              What happens next
            </Heading>
            <ol className="mt-6 flex list-decimal flex-col gap-3 pl-5 type-body text-fg marker:text-fg-muted">
              {/* The same three lines as on the contact page, from one source. */}
              {WHAT_HAPPENS_NEXT_STEPS.map((step) => (
                <li key={step} className="pl-2">
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-stack flex flex-wrap gap-3">
              <ButtonLink href={WORK_CTA.href} variant="secondary">
                {WORK_CTA.label}
              </ButtonLink>
              {booking ? (
                <ButtonLink href={booking.href} variant="secondary">
                  {booking.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
