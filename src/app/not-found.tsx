import type { Metadata } from "next";
import Link from "next/link";
import { SmartImage } from "@/components/media/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Tag";
import { MAIN_CTA, WORK_CTA } from "@/data/navigation";
import { projectsInOrder } from "@/data/projects";
import { SITE_NAME } from "@/lib/seo";
import { ASPECT_CLASS, cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: `Page not found — ${SITE_NAME}`,
  // The root layout sets the home page as canonical; a 404 has none.
  alternates: { canonical: null },
};

const TITLE_ID = "not-found-studies";

// Three columns already from 768px here, so SIZES.third (two columns on tablets) would
// ask for images that are too large. Same numbers, one breakpoint earlier.
const STUDY_SIZES = "(min-width: 1680px) 501px, (min-width: 768px) 30vw, 92vw";

// Next.js ships this file with every route: it stays a Server Component with plain
// links and imports no client component (so no Heading.tsx, which pulls in RevealText).
export default function NotFound() {
  const studies = projectsInOrder().slice(0, 3);

  return (
    <>
      <PageHero
        size="statement"
        tone="light"
        label="404"
        titleLines={["This frame was", "never rendered."]}
        intro="The page you are looking for does not exist or has moved."
        actions={
          <>
            <ButtonLink href={MAIN_CTA.href}>{MAIN_CTA.label}</ButtonLink>
            <ButtonLink href={WORK_CTA.href} variant="secondary">
              {WORK_CTA.label}
            </ButtonLink>
          </>
        }
      />

      <Section tone="light" spaceTop="none" aria-labelledby={TITLE_ID}>
        <Container>
          <h2 id={TITLE_ID} className="type-h2">
            Studies you can open
          </h2>
          <ul className="mt-stack grid gap-x-gap gap-y-10 md:grid-cols-3">
            {studies.map((project) => (
              <li key={project.slug}>
                <Link href={`/work/${project.slug}`} className="link-line-group block">
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-image bg-surface-2",
                      ASPECT_CLASS["4/3"],
                    )}
                  >
                    <SmartImage
                      src={project.hero.src}
                      alt={project.hero.alt}
                      sizes={STUDY_SIZES}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <h3 className="type-h3">
                      <span className="link-line">{project.title}</span>
                    </h3>
                    <Tag>{project.label}</Tag>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
