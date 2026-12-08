import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { RevealImage } from "@/components/motion/RevealImage";
import { Container } from "@/components/ui/Container";
import { Figure } from "@/components/ui/Figure";
import { Section } from "@/components/ui/Section";
import { Lightbox, type LightboxSlide } from "@/components/work/Lightbox";
import { getMedia } from "@/data/media";
import { shownGallery, type Project, type ProjectImage } from "@/data/projects";
import { cn, pad2 } from "@/lib/utils";

export type CaseGalleryProps = { project: Project };

type Entry = { image: ProjectImage; index: number };

// A "full" image that is square or upright would be taller than the screen and softer than
// its file at container width, so it gets the narrow width instead.
const NARROW_SIZES = "(min-width: 1040px) 960px, 92vw";

function isUpright(image: ProjectImage): boolean {
  return image.ratio === "1/1" || image.ratio === "4/5" || image.ratio === "3/4";
}

// Two consecutive "half" images form a pair; everything else is a row of its own.
function toRows(images: ProjectImage[]): Entry[][] {
  const rows: Entry[][] = [];
  images.forEach((image, index) => {
    const last = rows[rows.length - 1];
    const joinsPair = image.layout === "half" && last?.length === 1 && last[0].image.layout === "half";
    if (joinsPair) last.push({ image, index });
    else rows.push([{ image, index }]);
  });
  return rows;
}

function GalleryFigure({ entry, sizes, className }: { entry: Entry; sizes: string; className?: string }) {
  const { image, index } = entry;
  return (
    <Figure number={index + 2} caption={image.caption} className={className}>
      <a
        href={image.src}
        data-lightbox-index={index}
        aria-label={`View larger: ${image.caption}`}
        className="block cursor-zoom-in rounded-image"
      >
        <RevealImage ratio={image.ratio}>
          <SmartImage src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" />
        </RevealImage>
      </a>
    </Figure>
  );
}

export function CaseGallery({ project }: CaseGalleryProps) {
  const images = shownGallery(project);
  if (images.length === 0) return null;

  const slides: LightboxSlide[] = images.map((image, index) => {
    const { width, height } = getMedia(image.src);
    return {
      src: image.src,
      caption: `Fig. ${pad2(index + 2)} · ${image.caption}`,
      width,
      height,
      image: (
        <SmartImage
          src={image.src}
          alt={image.alt}
          fill
          quality={90}
          sizes={`(min-width: ${width}px) ${width}px, 100vw`}
          className="object-contain"
        />
      ),
    };
  });

  return (
    <Section tone="light" spaceTop="none" aria-label="Images of this study">
      <Container>
        <Lightbox slides={slides} className="flex flex-col gap-stack">
          {toRows(images).map((row) => {
            const [first] = row;
            if (first.image.layout === "half") {
              return (
                <div key={first.image.src} className="grid grid-cols-1 gap-x-gap gap-y-stack md:grid-cols-2">
                  {row.map((entry) => (
                    <GalleryFigure key={entry.image.src} entry={entry} sizes={SIZES.half} />
                  ))}
                </div>
              );
            }
            const upright = isUpright(first.image);
            return (
              <GalleryFigure
                key={first.image.src}
                entry={first}
                sizes={upright ? NARROW_SIZES : SIZES.container}
                className={cn(upright && "mx-auto w-full max-w-narrow")}
              />
            );
          })}
        </Lightbox>
      </Container>
    </Section>
  );
}
