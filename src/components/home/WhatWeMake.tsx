import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { RevealImage } from "@/components/motion/RevealImage";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { getRoute } from "@/data/navigation";
import { services, type Service } from "@/data/services";
import { cn } from "@/lib/utils";

const TITLE_ID = "services-title";

// The thumbnail is 96px wide on phones and 220px from 768px.
const THUMB_WIDTH = "w-24 md:w-55";
const THUMB_SIZES = `(min-width: 768px) ${SIZES.thumb}, ${SIZES.mini}`;

// One link per row: its ::before is stretched over the whole row.
const ROW_LINK = "before:absolute before:inset-0 before:z-1";

function ServiceRow({ service }: { service: Service }) {
  const primary = service.emphasis === "primary";
  const servicesPath = getRoute("services").path;

  return (
    <div
      className={cn(
        "group relative flex items-center gap-gap",
        primary ? "py-6 lg:py-8" : "py-4 lg:py-5",
      )}
    >
      <div className="min-w-0 flex-1 lg:grid lg:grid-cols-9 lg:items-baseline lg:gap-x-gap">
        <h3 className={cn("lg:col-span-4", primary ? "type-h3" : "type-h4")}>
          <TextLink href={`${servicesPath}#${service.id}`} className={ROW_LINK}>
            {service.name}
          </TextLink>
        </h3>
        <p
          className={cn(
            "mt-1 max-w-text text-fg-muted lg:col-span-5 lg:mt-0",
            primary ? "type-body" : "type-small",
          )}
        >
          {service.short}
        </p>
      </div>

      {primary && service.example ? (
        <RevealImage ratio="4/3" hoverZoom className={cn("shrink-0", THUMB_WIDTH)}>
          <SmartImage
            src={service.example.src}
            alt={service.example.alt}
            sizes={THUMB_SIZES}
            fill
            className="object-cover"
          />
        </RevealImage>
      ) : (
        // Keeps the text columns of a row without an image in line with the rows above.
        <div aria-hidden="true" className={cn("hidden shrink-0 lg:block", THUMB_WIDTH)} />
      )}
    </div>
  );
}

export function WhatWeMake() {
  return (
    <Section id="services" tone="alt" aria-labelledby={TITLE_ID}>
      <Container>
        <SectionHeading
          label="Services"
          title="What we make"
          titleId={TITLE_ID}
          intro="Five kinds of output. Pick one, or combine them for a launch."
          action={<TextLink href={getRoute("services").path}>All services</TextLink>}
        />
        <Stagger as="ul" className="mt-stack border-t border-hairline">
          {services.map((service) => (
            <StaggerItem as="li" key={service.id} className="border-b border-hairline">
              <ServiceRow service={service} />
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
