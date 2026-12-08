import { JsonLd } from "@/components/JsonLd";
import { FaqList } from "@/components/sections/FaqList";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section, type SectionTone } from "@/components/ui/Section";
import { faqsFor, type FaqPage } from "@/data/faq";
import { faqPageJsonLd } from "@/lib/seo";

export type FaqSectionProps = {
  page: FaqPage;
  heading?: string;
  label?: string;
  tone?: SectionTone;
  id?: string;
  /** Off by default: the same questions must not be marked up on several pages. Only /services turns it on. */
  jsonLd?: boolean;
};

export function FaqSection({
  page,
  heading = "Straight answers",
  label = "FAQ",
  tone = "light",
  id = "faq",
  jsonLd = false,
}: FaqSectionProps) {
  const entries = faqsFor(page);
  if (entries.length === 0) return null;

  const titleId = `${id}-title`;

  return (
    <Section tone={tone} id={id} aria-labelledby={titleId}>
      <Container>
        <div className="grid-site gap-y-stack">
          <div className="col-span-full lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-4 lg:self-start">
            <SectionHeading label={label} title={heading} titleId={titleId} />
          </div>
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <FaqList entries={entries} />
          </div>
        </div>
      </Container>
      {/* Structured data is built from the same entries that are rendered above. */}
      {jsonLd ? <JsonLd data={faqPageJsonLd(entries)} /> : null}
    </Section>
  );
}
