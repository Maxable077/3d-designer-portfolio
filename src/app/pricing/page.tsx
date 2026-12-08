import { BriefBuilder } from "@/components/pricing/BriefBuilder";
import { briefBuilderProps } from "@/components/pricing/brief-props";
import { PackageCards } from "@/components/pricing/PackageCards";
import { FaqSection } from "@/components/sections/FaqSection";
import { NextStep } from "@/components/sections/NextStep";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { hasRealPrices } from "@/data/pricing";
import { staticPageMetadata } from "@/lib/seo";

// Title and description follow hasRealPrices(): "Send a brief" until every package has a price.
export const metadata = staticPageMetadata("pricing");

const BRIEF_HEADING_ID = "brief-title";

// Until every package has a real price the page is the project brief: no cards, no "from" wording.
const COPY = {
  brief: {
    label: "Brief",
    title: "Tell us what you need.",
    intro:
      "Answer a few questions and send them with your name and email. We reply with a quote for your project.",
  },
  pricing: {
    label: "Pricing",
    title: "Clear starting points.",
    intro: "Three ways to start. Every project is still quoted from your brief.",
  },
} as const;

export default function PricingPage() {
  const priced = hasRealPrices();
  const copy = priced ? COPY.pricing : COPY.brief;

  return (
    <>
      <PageHero size="standard" label={copy.label} titleLines={[copy.title]} intro={copy.intro} />

      {priced ? (
        <Section tone="light" spaceTop="none" aria-label="Packages">
          <Container>
            <PackageCards />
          </Container>
        </Section>
      ) : null}

      <Section
        id="brief"
        tone="alt"
        hideActionBar
        aria-labelledby={priced ? BRIEF_HEADING_ID : undefined}
        aria-label={priced ? undefined : "Brief builder"}
      >
        <Container>
          <div className="grid-site gap-y-stack">
            {priced ? (
              <SectionHeading
                title="Or build your own brief"
                titleId={BRIEF_HEADING_ID}
                className="col-span-full"
              />
            ) : null}
            <div className="col-span-full lg:col-span-8">
              <BriefBuilder {...briefBuilderProps()} />
            </div>
          </div>
        </Container>
      </Section>

      {/* FAQ structured data is emitted on /services only. */}
      <FaqSection page="pricing" jsonLd={false} />
      <NextStep label="Next" title="See the work" href="/work" />
    </>
  );
}
