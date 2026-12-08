import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section, type SectionTone } from "@/components/ui/Section";
import { pad2 } from "@/lib/utils";

/** The three lines shown here and on the thank-you page. */
export const WHAT_HAPPENS_NEXT_STEPS = [
  "We read your brief.",
  "You get a reply by email, with questions or a quote.",
  "When the scope is clear, the project starts.",
] as const;

export type WhatHappensNextProps = {
  heading?: string;
  tone?: SectionTone;
  id?: string;
};

export function WhatHappensNext({
  heading = "What happens next",
  tone = "alt",
  id = "what-happens-next",
}: WhatHappensNextProps) {
  const titleId = `${id}-title`;

  return (
    <Section tone={tone} id={id} aria-labelledby={titleId}>
      <Container>
        <SectionHeading title={heading} titleId={titleId} />
        <Stagger as="ol" className="mt-stack grid gap-x-gap lg:grid-cols-3">
          {WHAT_HAPPENS_NEXT_STEPS.map((step, index) => (
            <StaggerItem
              as="li"
              key={step}
              className="flex flex-col gap-3 border-t border-hairline py-6 lg:pb-0"
            >
              <span className="type-caption text-fg-muted">{pad2(index + 1)}</span>
              <p className="type-h3">{step}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
