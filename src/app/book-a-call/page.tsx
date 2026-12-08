import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { MAIN_CTA } from "@/data/navigation";
import { hasBooking, studio } from "@/data/studio";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("bookACall");

const WHAT_TO_EXPECT = [
  "You show or describe the product.",
  "We talk through which images would help.",
  "We follow up by email.",
];

export default function BookACallPage() {
  const bookingUrl = studio.bookingUrl;
  // Without a booking link this page does not exist: the contact form takes over.
  if (!hasBooking() || !bookingUrl) redirect("/contact");

  return (
    <>
      <PageHero
        size="compact"
        label="Call"
        titleLines={[`Book a ${studio.callMinutes}-minute call.`]}
        intro="A short call to talk through your product and what you need."
      />
      <Section spaceTop="none" aria-labelledby="book-a-call-expect">
        <Container>
          <div data-no-closing-cta className="max-w-text">
            <Heading level={2} size="h3" id="book-a-call-expect">
              What to expect
            </Heading>
            <ul className="mt-6 flex list-disc flex-col gap-3 pl-5 type-body text-fg marker:text-fg-muted">
              {WHAT_TO_EXPECT.map((line) => (
                <li key={line} className="pl-2">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-stack flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href={bookingUrl} external>
                Choose a time
              </ButtonLink>
              <TextLink href={MAIN_CTA.href}>Prefer to write? Start a project</TextLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
