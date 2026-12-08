import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { Reveal } from "@/components/motion/Reveal";
import { RevealImage } from "@/components/motion/RevealImage";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { Heading, SectionHeading } from "@/components/ui/Heading";
import { Section, type SectionSpace, type SectionTone } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { getRoute } from "@/data/navigation";
import { confirmedPromises, hasFounder, hasPortrait, studio } from "@/data/studio";
import { verifiedTestimonials } from "@/data/testimonials";

export type StudioNoteProps = {
  heading?: string;
  label?: string;
  variant?: "short" | "full";
  tone?: SectionTone;
  id?: string;
  /**
   * Addition to the spec: top padding of the section. The full variant follows a hero
   * of the same tone on the Studio page, so it drops its top padding by default.
   */
  spaceTop?: SectionSpace;
  /**
   * Addition to the spec: whether a lead paragraph opens the text. The full variant sits
   * directly under the Studio hero, whose intro is `studio.lead`, so it leaves the lead
   * out by default. The short variant always opens with one, but not with `studio.lead`:
   * the home hero already prints that sentence, so it uses the second Studio paragraph.
   */
  showLead?: boolean;
};

// Owners may or may not type the quotation marks themselves; the page adds real ones.
function stripQuoteMarks(quote: string): string {
  return quote.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, "");
}

export function StudioNote({
  heading = "Who you work with",
  label = "Studio",
  variant = "short",
  tone = "light",
  id,
  spaceTop,
  showLead,
}: StudioNoteProps) {
  const full = variant === "full";
  const withLead = showLead ?? !full;
  const titleId = `${id ?? "studio-note"}-title`;

  // Everything below is a switch in src/data/studio.ts: empty means it is not rendered at all.
  const founder = hasFounder() ? studio.founder : null;
  const portraitSrc = hasPortrait() ? studio.portrait.src : null;
  const promises = confirmedPromises(4);
  const quotes = full ? verifiedTestimonials() : verifiedTestimonials().slice(0, 1);

  const headingBlock = <SectionHeading label={label} title={heading} titleId={titleId} />;

  const body = (
    <Reveal>
      {withLead ? (
        // Falls back to the lead when the owner has shortened studio.about.
        <p className="type-lead">{full ? studio.lead : (studio.about[1] ?? studio.lead)}</p>
      ) : null}

      {full
        ? studio.about.map((paragraph) => (
            <p key={paragraph} className="type-body mt-6 max-w-text first:mt-0">
              {paragraph}
            </p>
          ))
        : null}

      {founder ? (
        <div className="mt-stack border-t border-hairline pt-8">
          {founder.note?.map((paragraph) => (
            <p key={paragraph} className="type-body mt-4 max-w-text first:mt-0">
              {paragraph}
            </p>
          ))}
          <p className="type-h4 mt-6">{founder.name}</p>
          {founder.role ? <p className="type-small text-fg-muted">{founder.role}</p> : null}
        </div>
      ) : null}

      {promises.length > 0 ? (
        <div className="mt-stack">
          <Heading level={3} size="h4">
            What you can count on
          </Heading>
          <Stagger as="ul" className="mt-4 border-t border-hairline">
            {promises.map((promise) => (
              <StaggerItem as="li" key={promise.id} className="border-b border-hairline py-4">
                <p className="type-body">{promise.title}</p>
                {promise.text && promise.text !== promise.title ? (
                  <p className="type-small mt-1 max-w-text text-fg-muted">{promise.text}</p>
                ) : null}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      ) : null}

      {full ? null : (
        <div className="mt-8">
          <TextLink href={getRoute("studio").path}>About the studio</TextLink>
        </div>
      )}
    </Reveal>
  );

  return (
    <Section
      tone={tone}
      id={id}
      spaceTop={spaceTop ?? (full ? "none" : "md")}
      aria-labelledby={titleId}
    >
      <Container>
        {portraitSrc ? (
          <div className="grid-site gap-y-stack">
            <div className="col-span-full lg:col-span-7">
              {headingBlock}
              <div className="mt-stack">{body}</div>
            </div>
            <div className="col-span-full md:col-span-4 lg:col-start-9">
              <RevealImage ratio="4/5">
                <SmartImage
                  src={portraitSrc}
                  alt={studio.portrait.alt ?? (founder?.name ? `Portrait of ${founder.name}` : "")}
                  fill
                  sizes={SIZES.third}
                  className="object-cover"
                />
              </RevealImage>
            </div>
          </div>
        ) : (
          // No portrait: no placeholder, the text spreads over the full width instead.
          <div className="grid-site gap-y-stack">
            <div className="col-span-full lg:col-span-5">{headingBlock}</div>
            <div className="col-span-full lg:col-span-7 lg:col-start-6">{body}</div>
          </div>
        )}

        {quotes.length > 0 ? (
          <Stagger
            as="ul"
            className="mt-stack grid gap-x-gap gap-y-stack border-t border-hairline pt-stack md:grid-cols-2"
          >
            {quotes.map((item) => (
              <StaggerItem as="li" key={`${item.name}-${item.company}`}>
                <figure>
                  <blockquote>
                    <p className="type-lead">“{stripQuoteMarks(item.quote)}”</p>
                  </blockquote>
                  <figcaption className="type-small mt-4 text-fg-muted">
                    {[item.name, item.role, item.company].filter(Boolean).join(", ")}
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        ) : null}
      </Container>
    </Section>
  );
}
