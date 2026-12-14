import type { CSSProperties } from "react";
import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { SmartVideo } from "@/components/media/SmartVideo";
import { PauseMotionButton } from "@/components/motion/PauseMotionButton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Figure } from "@/components/ui/Figure";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";
import { ASPECT_CLASS, cn } from "@/lib/utils";

export type CaseHeroProps = { project: Project };

export function CaseHero({ project }: CaseHeroProps) {
  const facts = [
    { term: "Industry", value: project.industry },
    { term: "Year", value: String(project.meta.year) },
    { term: "Used for", value: project.usedFor.join(", ") },
  ].filter((fact) => fact.value !== "");

  const heroImage = (
    <SmartImage
      src={project.hero.src}
      alt={project.hero.alt}
      fill
      priority
      quality={90}
      sizes={SIZES.container}
      className="object-cover"
    />
  );

  return (
    <header
      data-hero=""
      data-tone="light"
      className="relative bg-surface pt-[calc(var(--header-h)+var(--spacing-section-sm))] pb-section-sm text-fg"
    >
      <Container>
        <Breadcrumbs items={[{ label: "Work", href: "/work" }, { label: project.title }]} />
        <div className="hero-rise mt-8" style={{ "--i": 0 } as CSSProperties}>
          <Tag>{project.label}</Tag>
        </div>
        <h1 className="type-h1 mt-4">
          <span className="hero-line" style={{ "--line": 0 } as CSSProperties}>
            <span>{project.title}</span>
          </span>
        </h1>
        <dl
          className="hero-rise mt-8 grid grid-cols-1 gap-x-gap gap-y-4 border-t border-hairline pt-6 sm:grid-cols-3"
          style={{ "--i": 1 } as CSSProperties}
        >
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt className="type-label text-fg-muted">{fact.term}</dt>
              <dd className="type-body mt-1">{fact.value}</dd>
            </div>
          ))}
        </dl>
        {/* No entrance animation on the main image: it is the largest paint of the page. */}
        <Figure number={1} caption={project.hero.caption} className="mt-stack">
          {project.film ? (
            // The hero image is the poster: it stays for reduced motion and data saver,
            // and the film fades in over it once it plays.
            <SmartVideo
              src={project.film.src}
              mobileSrc={project.film.mobileSrc}
              className={cn("rounded-image", ASPECT_CLASS["16/9"])}
              poster={heroImage}
            />
          ) : (
            <div className={cn("relative overflow-hidden rounded-image", ASPECT_CLASS["16/9"])}>
              {heroImage}
            </div>
          )}
        </Figure>
        {/* The film loops for longer than five seconds, so it gets the pause control. */}
        {project.film ? <PauseMotionButton className="type-small mt-3" /> : null}
      </Container>
    </header>
  );
}
