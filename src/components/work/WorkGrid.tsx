import { SIZES } from "@/components/media/sizes";
import { WorkCard } from "@/components/work/WorkCard";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

export type WorkGridProps = { projects: Project[]; className?: string };

type Slot = { item: string; frame: string; sizes: string };

// In a 7 + 5 row both frames share one height (the 3/2 height of the wide card), so a 16:9
// source is drawn wider than its column. sizes follows the drawn width, and adds the
// two-column step from 768px that the presets do not have.
const PAIR_SIZES = "(min-width: 1680px) 1061px, (min-width: 1024px) 64vw, (min-width: 768px) 46vw, 92vw";

const FEATURE: Slot = { item: "md:col-span-2 lg:col-span-12", frame: "md:aspect-[16/9]", sizes: SIZES.container };
const WIDE: Slot = { item: "lg:col-span-7", frame: "lg:aspect-[3/2]", sizes: PAIR_SIZES };
const NARROW: Slot = { item: "lg:col-span-5", frame: "lg:aspect-auto lg:min-h-0 lg:flex-1", sizes: PAIR_SIZES };

function slotFor(index: number, total: number): Slot {
  if (index === 0) return FEATURE;
  const pair = Math.floor((index - 1) / 2);
  const first = (index - 1) % 2 === 0;
  if (first && index === total - 1) return FEATURE; // a card without a partner takes the full row
  const wideFirst = pair % 2 === 0;
  return first === wideFirst ? WIDE : NARROW;
}

export function WorkGrid({ projects, className }: WorkGridProps) {
  return (
    <ul className={cn("grid grid-cols-1 gap-x-gap gap-y-stack md:grid-cols-2 lg:grid-cols-12", className)}>
      {projects.map((project, index) => {
        const slot = slotFor(index, projects.length);
        return (
          <li key={project.slug} className={cn("flex", slot.item)}>
            <WorkCard
              project={project}
              ratio="4/3"
              className="w-full"
              frameClassName={slot.frame}
              sizes={slot.sizes}
              priority={index === 0}
            />
          </li>
        );
      })}
    </ul>
  );
}
