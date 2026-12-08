import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { CgiOrPhotoshoot } from "@/components/sections/CgiOrPhotoshoot";
import { FaqSection } from "@/components/sections/FaqSection";
import { NextStep } from "@/components/sections/NextStep";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { DestinationsStrip } from "@/components/services/DestinationsStrip";
import { coverFactor, ServiceBlock, serviceExampleCaption } from "@/components/services/ServiceBlock";
import { ServiceExtras } from "@/components/services/ServiceExtras";
import {
  ServiceShowcase,
  type ServiceShowcaseItem,
  type ServiceShowcaseRatio,
} from "@/components/services/ServiceShowcase";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";
import { MAIN_CTA } from "@/data/navigation";
import { services, type Service } from "@/data/services";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("services");

const FRAME_RATIO: Record<ServiceShowcaseRatio, number> = { "4/5": 4 / 5, "4/3": 4 / 3 };

// SIZES.five (the frame's column), widened by how far object-cover draws the file past the frame.
function frameSizes(src: string, ratio: ServiceShowcaseRatio): string {
  const wide = coverFactor(src, FRAME_RATIO[ratio]);
  if (wide === 1) return SIZES.five;
  return `(min-width: 1680px) ${Math.ceil(633 * wide)}px, (min-width: 1024px) ${Math.ceil(38 * wide)}vw, 92vw`;
}

function showcaseItem(service: Service): ServiceShowcaseItem {
  const example = service.example;
  // The film still is a wide frame of the film; a 4/5 crop would enlarge it past its pixel size.
  const ratio: ServiceShowcaseRatio = example?.isFilm ? "4/3" : "4/5";

  return {
    id: service.id,
    alt: example?.alt ?? "",
    caption: serviceExampleCaption(service),
    ratio,
    media: example ? (
      <SmartImage
        src={example.src}
        alt={example.alt}
        sizes={frameSizes(example.src, ratio)}
        fill
        className="object-cover"
      />
    ) : null,
    block: <ServiceBlock service={service} />,
  };
}

export default function ServicesPage() {
  const primaryServices = services.filter((service) => service.emphasis === "primary");

  return (
    <>
      <PageHero
        size="standard"
        label="Services"
        titleLines={["Images for every place", "your product is sold."]}
        intro="Product CGI for brands and makers: packshots, lifestyle scenes, detail images and product films, made from your CAD files, sketches or photos."
        actions={
          <ButtonLink href={MAIN_CTA.href} size="lg">
            {MAIN_CTA.label}
          </ButtonLink>
        }
      />

      <Section tone="light" spaceTop="none">
        <Container>
          <VisuallyHidden as="h2">What we make</VisuallyHidden>
          <ServiceShowcase items={primaryServices.map(showcaseItem)} />
          <ServiceExtras className="mt-stack" />
        </Container>
      </Section>

      <DestinationsStrip />

      <CgiOrPhotoshoot id="cgi-or-photoshoot" />

      <ProcessSteps detail="full" progressLine tone="alt" />

      {/* The one page that emits the FAQ as structured data. */}
      <FaqSection page="services" jsonLd />

      <NextStep label="Next" title="See the work" href="/work" />
    </>
  );
}
