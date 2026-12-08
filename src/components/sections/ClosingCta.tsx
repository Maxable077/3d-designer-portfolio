import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { MAIN_CTA } from "@/data/navigation";

export type ClosingCtaProps = {
  heading?: string;
  body?: string;
};

const TITLE_ID = "closing-cta-title";

/**
 * The closing block. Rendered by the footer only, so it inherits the footer's dark tone
 * and paints no background of its own. Static on purpose: the footer can sit pinned
 * under the page (the curtain), where a scroll reveal would never be seen to play.
 */
export function ClosingCta({
  heading = "Have a product to show?",
  body = "Send a short brief. A sketch, a CAD file or a few photos is enough to start.",
}: ClosingCtaProps) {
  return (
    <section
      data-closing-cta=""
      data-hide-action-bar=""
      aria-labelledby={TITLE_ID}
      className="py-section"
    >
      <Container>
        <div className="grid-site">
          <Heading level={2} size="display" id={TITLE_ID} className="col-span-full lg:col-span-10">
            {heading}
          </Heading>
        </div>
        <div className="mt-stack flex flex-col items-start gap-8">
          <p className="type-lead max-w-text text-fg-muted">{body}</p>
          <Magnetic>
            <ButtonLink href={MAIN_CTA.href} size="lg">
              {MAIN_CTA.label}
            </ButtonLink>
          </Magnetic>
        </div>
      </Container>
    </section>
  );
}
