import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { RevealImage } from "@/components/motion/RevealImage";
import { Tag } from "@/components/ui/Tag";
import { TextLink } from "@/components/ui/TextLink";
import type { Project } from "@/data/projects";

export type StudyCardProps = { project: Project };

export function StudyCard({ project }: StudyCardProps) {
  return (
    <article
      data-tone="alt"
      className="group link-line-group card-press relative grid h-full overflow-hidden rounded-card border border-hairline bg-surface text-fg lg:grid-cols-12"
    >
      {/* The card clips the image, so the frame itself has no radius. From 1024px it fills
          the card height instead of keeping 4/3. SIZES.seven is also right below 1024px (92vw). */}
      <RevealImage
        ratio="4/3"
        rounded={false}
        hoverZoom
        className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:aspect-auto lg:h-full"
      >
        <SmartImage
          src={project.hero.src}
          alt={project.hero.alt}
          sizes={SIZES.seven}
          fill
          className="object-cover"
        />
      </RevealImage>

      <div className="flex flex-col items-start p-6 md:p-8 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:p-10">
        <Tag>{project.label}</Tag>
        <h3 className="type-h2 mt-5 lg:mt-6">
          {/* The card title gets the text-link line while the card is hovered (same as WorkCard). */}
          <span className="link-line after:bottom-0">{project.title}</span>
        </h3>
        <p className="type-small mt-3 text-fg-muted">
          {project.industry} · {project.meta.year}
        </p>
        <p className="type-body mt-5 max-w-text">{project.shortDescription}</p>
        <div className="mt-6 lg:mt-auto lg:pt-8">
          {/* One link per card: its ::before is stretched over the whole card. */}
          <TextLink
            href={`/work/${project.slug}`}
            arrow
            className="before:absolute before:inset-0 before:z-1"
          >
            {`See the ${project.title} study`}
          </TextLink>
        </div>
      </div>
    </article>
  );
}
