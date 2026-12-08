import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { NextStep } from "@/components/sections/NextStep";
import { StudioNote } from "@/components/sections/StudioNote";
import { StudioFacts } from "@/components/studio/StudioFacts";
import { StudioFigure } from "@/components/studio/StudioFigure";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { services } from "@/data/services";
import { studio } from "@/data/studio";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("about");

const TITLE_LINES = ["A small studio", "for product images."];

export default function StudioPage() {
  // While the owner has not confirmed a fuller lead, studio.lead is the heading's own
  // sentence. It is then left out here instead of being printed twice.
  const intro = studio.lead.trim() === TITLE_LINES.join(" ") ? undefined : studio.lead;

  return (
    <>
      <PageHero size="statement" label="Studio" titleLines={TITLE_LINES} intro={intro} />

      <StudioNote variant="full" heading="Who you work with" />

      <StudioFigure />

      <StudioFacts />

      <Section tone="light" aria-labelledby="studio-services-title">
        <Container>
          <div className="grid-site gap-y-stack">
            <div className="col-span-full lg:col-span-5">
              <SectionHeading title="What we make" titleId="studio-services-title" />
              <div className="mt-6">
                <TextLink href="/services" arrow>
                  All services
                </TextLink>
              </div>
            </div>

            <Stagger
              as="ul"
              className="col-span-full border-t border-hairline lg:col-span-6 lg:col-start-7"
            >
              {services.map((service) => (
                <StaggerItem as="li" key={service.id} className="border-b border-hairline py-4">
                  <TextLink href={`/services#${service.id}`} className="type-h3">
                    {service.name}
                  </TextLink>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </Section>

      <NextStep title="See the work" href="/work" />
    </>
  );
}
