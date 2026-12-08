import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { Reveal } from "@/components/motion/Reveal";
import { RevealImage } from "@/components/motion/RevealImage";
import { Figure } from "@/components/ui/Figure";
import { Heading, Text } from "@/components/ui/Heading";
import { TextLink } from "@/components/ui/TextLink";
import { getMedia } from "@/data/media";
import { getProjectBySlug } from "@/data/projects";
import type { Service } from "@/data/services";
import { cn } from "@/lib/utils";

export type ServiceBlockProps = {
  service: Service;
  className?: string;
};

/**
 * With object-cover a file that is wider than its frame is drawn wider than the frame.
 * Returns that factor (1 or more), so `sizes` can state the drawn width.
 */
export function coverFactor(src: string, frameRatio: number): number {
  const { width, height } = getMedia(src);
  return Math.max(1, width / height / frameRatio);
}

/** The line under a film example; a still stands in for the film, so it says so. */
export function serviceExampleCaption(service: Service): string | undefined {
  const example = service.example;
  if (!example?.isFilm) return undefined;
  const project = getProjectBySlug(example.projectSlug);
  return project ? `Still from the ${project.title} film` : undefined;
}

function ExchangeList({ id, label, items }: { id: string; label: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <p id={id} className="type-label text-fg-muted">
        {label}
      </p>
      <ul aria-labelledby={id} className="mt-3 border-t border-hairline">
        {items.map((item) => (
          <li key={item} className="type-body border-b border-hairline py-3">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServiceBlock({ service, className }: ServiceBlockProps) {
  const example = service.example;
  const project = example ? getProjectBySlug(example.projectSlug) : undefined;
  const titleId = `${service.id}-title`;
  // The inline example is shown under 1024px only, in a 4/3 frame.
  const wide = example ? coverFactor(example.src, 4 / 3) : 1;
  const inlineSizes =
    wide > 1 ? `(min-width: 768px) ${Math.ceil(46 * wide)}vw, ${Math.ceil(92 * wide)}vw` : SIZES.half;

  return (
    <article
      id={service.id}
      aria-labelledby={titleId}
      className={cn("scroll-mt-(--header-h)", className)}
    >
      <Reveal>
        <Heading level={3} size="h2" id={titleId}>
          {service.name}
        </Heading>
        <Text size="lead" className="mt-5 max-w-text">
          {service.description}
        </Text>
      </Reveal>

      <div className={cn("mt-8 grid gap-x-gap gap-y-8", example && "md:grid-cols-2 lg:grid-cols-1")}>
        {example ? (
          // From 1024px the showcase shows the example in its own column instead.
          <Figure caption={serviceExampleCaption(service)} className="lg:hidden">
            <RevealImage ratio="4/3">
              <SmartImage
                src={example.src}
                alt={example.alt}
                sizes={inlineSizes}
                fill
                className="object-cover"
              />
            </RevealImage>
          </Figure>
        ) : null}
        <Reveal
          className={cn(
            "grid content-start gap-x-gap gap-y-8 sm:grid-cols-2",
            example && "md:grid-cols-1 lg:grid-cols-2",
          )}
        >
          <ExchangeList id={`${service.id}-send`} label="What you send" items={service.youSend} />
          <ExchangeList id={`${service.id}-get`} label="What you get" items={service.youGet} />
        </Reveal>
      </div>

      <div className="mt-8 flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
        {/* Not for a film still: the study page shows images only, so the link would promise a film. */}
        {project && !example?.isFilm ? (
          <TextLink href={`/work/${project.slug}`}>See it in the {project.title} study</TextLink>
        ) : null}
        <TextLink href={`/contact?need=${service.id}`} arrow>
          Start a project with {service.name.toLowerCase()}
        </TextLink>
      </div>
    </article>
  );
}
