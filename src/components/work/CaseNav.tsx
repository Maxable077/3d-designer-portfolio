import Link from "next/link";
import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { RevealImage } from "@/components/motion/RevealImage";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { adjacentProjects } from "@/data/projects";

export type CaseNavProps = { slug: string };

export function CaseNav({ slug }: CaseNavProps) {
  const { previous, next } = adjacentProjects(slug);

  return (
    <Section tone="light" spaceBottom="sm">
      <Container>
        <nav aria-label="More studies">
          <Link href={`/work/${next.slug}`} className="group link-line-group card-press block rounded-image">
            <span className="type-label block text-fg-muted">Next study</span>
            <h2 className="type-h2 mt-4">
              {/* The text-link line (globals.css), pulled up to sit under large type. */}
              <span className="link-line after:bottom-0">{next.title}</span>
            </h2>
            <RevealImage ratio="16/9" hoverZoom className="mt-8">
              <SmartImage src={next.hero.src} alt={next.hero.alt} fill sizes={SIZES.container} className="object-cover" />
            </RevealImage>
          </Link>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <TextLink href={`/work/${previous.slug}`}>Previous study: {previous.title}</TextLink>
            <TextLink href="/work">All work</TextLink>
          </div>
        </nav>
      </Container>
    </Section>
  );
}
