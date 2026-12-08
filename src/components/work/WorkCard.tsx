import Link from "next/link";
import { SmartImage } from "@/components/media/SmartImage";
import { RevealImage } from "@/components/motion/RevealImage";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";
import { cn, type AspectRatio } from "@/lib/utils";

export type WorkCardProps = {
  project: Project;
  sizes: string;
  ratio: AspectRatio;
  priority?: boolean;
  className?: string; // on the link
  frameClassName?: string; // on the image frame, e.g. another ratio from a breakpoint
};

export function WorkCard({ project, sizes, ratio, priority = false, className, frameClassName }: WorkCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={cn("group link-line-group card-press flex flex-col rounded-image", className)}
    >
      <RevealImage ratio={ratio} hoverZoom className={frameClassName}>
        <SmartImage
          src={project.hero.src}
          alt={project.hero.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </RevealImage>
      <div className="mt-4 flex items-center justify-between gap-4">
        <h2 className="type-h3">
          {/* The text-link line (globals.css), pulled up to sit under the title. */}
          <span className="link-line after:bottom-0">{project.title}</span>
        </h2>
        <Tag className="shrink-0">{project.label}</Tag>
      </div>
      <p className="type-small mt-1 text-fg-muted">
        {project.industry} · {project.meta.year}
      </p>
    </Link>
  );
}
