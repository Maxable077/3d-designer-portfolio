import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export type NextStepProps = {
  title: string;
  href: string;
  label?: string;
  description?: string;
};

/**
 * The fixed last block of a page before the footer: one full-width link row.
 * No top padding of its own: the hairline is its top edge and the block above gives the space.
 */
export function NextStep({ title, href, label = "Next", description }: NextStepProps) {
  return (
    <Section tone="light" as="div" spaceTop="none" spaceBottom="sm">
      <Container>
        <Reveal>
          <Link
            href={href}
            className="link-line-group flex items-end justify-between gap-gap border-t border-hairline pt-stack"
          >
            <div className="min-w-0">
              <p className="type-label text-fg-muted">{label}</p>
              {/* A paragraph, not a heading: this is a link row, not a section of the page. */}
              <p className="type-h2 mt-4">
                {/* The text-link line (globals.css), pulled up to sit under large type. */}
                <span className="link-line after:bottom-0">{title}</span>
              </p>
              {description ? (
                <p className="type-body mt-4 max-w-text text-fg-muted">{description}</p>
              ) : null}
            </div>
            <ArrowRight aria-hidden="true" strokeWidth={1.5} className="mb-3 size-5 shrink-0" />
          </Link>
        </Reveal>
      </Container>
    </Section>
  );
}
