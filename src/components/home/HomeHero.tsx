import { Fragment, type CSSProperties } from "react";
import { SmartImage } from "@/components/media/SmartImage";
import { SmartVideo } from "@/components/media/SmartVideo";
import { HeroShrink } from "@/components/motion/HeroShrink";
import { Magnetic } from "@/components/motion/Magnetic";
import { PauseMotionButton } from "@/components/motion/PauseMotionButton";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HERO_MEDIA } from "@/data/media";
import { MAIN_CTA, WORK_CTA } from "@/data/navigation";
import { studio } from "@/data/studio";

const TITLE_ID = "home-hero-title";
const TITLE_LINES = ["Product visuals", "without the photoshoot."];

// Describes the first frame of the film (both posters show the same view).
const POSTER_ALT =
  "Brushed-steel espresso machine with a pressure gauge, three toggle switches and a walnut-handled portafilter, in warm daylight";

// Under 480px the two buttons stack and fill the width.
const BUTTON_WIDTH = "w-full min-[30rem]:w-auto";

/*
 * Readability of paper-coloured text on the film. The posters and the film frames contain
 * pure white pixels, and white needs at least 62% ink on top to stay under #737373
 * (4.5:1 against paper). Both overlays therefore hold 64% wherever text can sit:
 * the top one across the header height, the bottom one across the whole text block,
 * whatever its height (it is anchored to the text, not to the hero). Do not lower these.
 */
const HEADER_OVERLAY =
  "bg-linear-to-b from-ink/64 from-[length:var(--header-h)] to-transparent to-[length:calc(var(--header-h)+22%)]";
const TEXT_OVERLAY =
  "[--fade:8rem] lg:[--fade:12rem] top-[calc(var(--fade)*-1)] bg-linear-to-t from-ink/86 via-ink/64 via-[length:calc(100%-var(--fade))] to-transparent";

export function HomeHero() {
  return (
    <HeroShrink tone="dark">
      <section
        aria-labelledby={TITLE_ID}
        // overflow-clip, not hidden: the rounded edge clips without creating a scroll container.
        className="relative flex h-svh min-h-144 flex-col justify-end overflow-clip rounded-b-section bg-ink text-fg"
      >
        <SmartVideo
          src={HERO_MEDIA.video}
          mobileSrc={HERO_MEDIA.videoMobile}
          className="absolute inset-0"
          videoClassName="object-cover"
          poster={
            <SmartImage
              src={HERO_MEDIA.poster}
              mobileSrc={HERO_MEDIA.posterMobile}
              alt={POSTER_ALT}
              sizes="100vw"
              fill
              priority
              className="object-cover"
            />
          }
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${HEADER_OVERLAY}`}
        />

        <div className="relative">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 ${TEXT_OVERLAY}`}
          />
          <Container className="relative pb-section-sm">
            <SectionLabel className="text-fg">{studio.label}</SectionLabel>
            <h1 id={TITLE_ID} className="type-display type-on-image mt-4 max-w-[16ch] lg:mt-6">
              {TITLE_LINES.map((line, index) => (
                <Fragment key={line}>
                  {/* A real space between the lines: screen readers read one sentence. */}
                  {index > 0 ? " " : null}
                  <span className="hero-line" style={{ "--line": index } as CSSProperties}>
                    <span>{line}</span>
                  </span>
                </Fragment>
              ))}
            </h1>
            <p
              className="type-lead hero-rise mt-6 max-w-text"
              style={{ "--i": 0 } as CSSProperties}
            >
              {studio.lead}
            </p>
            <div
              className="hero-rise mt-8 flex flex-col gap-3 min-[30rem]:flex-row min-[30rem]:items-center"
              style={{ "--i": 1 } as CSSProperties}
            >
              <Magnetic>
                <ButtonLink href={MAIN_CTA.href} size="lg" className={BUTTON_WIDTH}>
                  {MAIN_CTA.label}
                </ButtonLink>
              </Magnetic>
              <ButtonLink
                href={WORK_CTA.href}
                variant="secondary"
                size="lg"
                className={BUTTON_WIDTH}
              >
                {WORK_CTA.label}
              </ButtonLink>
            </div>
            {/* Next to the film it controls: in the bottom padding on phones, level with the buttons from 768px. */}
            <PauseMotionButton className="type-small absolute right-gutter bottom-1.5 md:bottom-[calc(var(--spacing-section-sm)+0.25rem)]" />
          </Container>
        </div>
      </section>
    </HeroShrink>
  );
}
