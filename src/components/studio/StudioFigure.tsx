import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { Parallax } from "@/components/motion/Parallax";
import { RevealImage } from "@/components/motion/RevealImage";
import { Container } from "@/components/ui/Container";
import { Figure } from "@/components/ui/Figure";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { getProjectBySlug } from "@/data/projects";

export type StudioFigureProps = {
  src?: string; // key in mediaImages
  alt?: string;
  projectSlug?: string; // the study the image comes from
  objectPosition?: string;
};

const DEFAULT_SRC = "/project-forma-interior.png";
const DEFAULT_ALT =
  "Lounge chair with a dark wooden frame and cream upholstery in a sunlit plaster room";
// The file is 4/3 in a 16/9 frame: a slightly low crop keeps the chair legs in
// view at both ends of the parallax travel.
const DEFAULT_POSITION = "50% 60%";

export function StudioFigure({
  src = DEFAULT_SRC,
  alt,
  projectSlug = "forma-chair",
  objectPosition,
}: StudioFigureProps): React.JSX.Element {
  const project = getProjectBySlug(projectSlug);

  // The study's own description of the image is the source for the alt text.
  const studyImage = project
    ? [project.hero, ...project.gallery].find((image) => image.src === src)
    : undefined;
  const imageAlt = alt ?? studyImage?.alt ?? (src === DEFAULT_SRC ? DEFAULT_ALT : "");

  // The caption is the link to the study. On touch screens it gets a 44px row to tap.
  const caption = project ? (
    <TextLink
      variant="inline"
      href={`/work/${project.slug}`}
      className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
    >
      From the {project.title} study
    </TextLink>
  ) : undefined;

  return (
    <Section tone="light" spaceTop="none">
      <Container>
        <Figure caption={caption}>
          {/* Parallax sits outside the frame so the frame keeps its own size whether the
              effect is active or not; both layers round their corners because the active
              parallax clips the frame's own. */}
          <Parallax className="rounded-image">
            <RevealImage ratio="16/9">
              <SmartImage
                src={src}
                alt={imageAlt}
                sizes={SIZES.container}
                fill
                objectPosition={
                  objectPosition ?? (src === DEFAULT_SRC ? DEFAULT_POSITION : undefined)
                }
                className="object-cover"
              />
            </RevealImage>
          </Parallax>
        </Figure>
      </Container>
    </Section>
  );
}
