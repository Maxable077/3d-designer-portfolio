import { JsonLd } from "@/components/JsonLd";
import { NextStep } from "@/components/sections/NextStep";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { CaseOffer } from "@/components/work/CaseOffer";
import { WorkGrid } from "@/components/work/WorkGrid";
import { MAIN_CTA } from "@/data/navigation";
import { projectsInOrder } from "@/data/projects";
import { staticPageMetadata, workListJsonLd } from "@/lib/seo";

export const metadata = staticPageMetadata("work");

export default function WorkPage() {
  const studies = projectsInOrder();

  return (
    <>
      <PageHero
        size="standard"
        label="Work"
        titleLines={["Selected work"]}
        intro="Eight concept studies across products, interiors, manufacturing and architecture, three of them with a short film."
      />
      <Section tone="light" spaceTop="none" aria-label="Studies">
        <Container>
          <WorkGrid projects={studies} />
        </Container>
      </Section>
      <CaseOffer
        heading="Need images like these for your product?"
        body="Tell us what you sell and where the images will be used."
        cta={MAIN_CTA}
      />
      <NextStep label="Next" title="What we make" href="/services" />
      {/* Last, never first: the header reads the tone of the first block in <main>. */}
      <JsonLd data={workListJsonLd(studies)} />
    </>
  );
}
