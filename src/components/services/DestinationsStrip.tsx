import { Marquee } from "@/components/motion/Marquee";
import { PauseMotionButton } from "@/components/motion/PauseMotionButton";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { imageDestinations } from "@/data/services";

/** A slow band of the places the images end up, with its pause control beside it. */
export function DestinationsStrip() {
  if (imageDestinations.length === 0) return null;

  return (
    <Section tone="alt" space="sm">
      <Container className="flex items-center justify-between gap-gap">
        <SectionLabel>Where the images go</SectionLabel>
        <PauseMotionButton />
      </Container>
      <Marquee label="Where the images are used" className="mt-6">
        {imageDestinations.map((destination) => (
          <span key={destination} className="type-h2 whitespace-nowrap">
            {destination}
            <span aria-hidden="true" className="mx-[0.5em] text-fg-muted">
              ·
            </span>
          </span>
        ))}
      </Marquee>
    </Section>
  );
}
