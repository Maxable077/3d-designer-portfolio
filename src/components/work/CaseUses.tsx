import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { projectTools, shownGallery, type Project, type ProjectUse } from "@/data/projects";

export type CaseUsesProps = { project: Project };

const USE_TEXT: Record<ProjectUse, string> = {
  "Web shop": "Packshots and details sized for product pages and marketplaces.",
  Campaign: "Wide scenes with room for a headline, for launches and ads.",
  Social: "Square and vertical crops for feeds and stories.",
};

// "Web shop" on a page that shows no packshot: the text must not name images the page hides.
const WEB_SHOP_TEXT_WITHOUT_PACKSHOT = "Detail images sized for product pages and marketplaces.";

export function CaseUses({ project }: CaseUsesProps) {
  const tools = projectTools(project);
  const hasUses = project.usedFor.length > 0;
  if (!hasUses && !tools) return null;

  const hasPackshot = shownGallery(project).some((image) => image.kind === "packshot");

  return (
    <Section tone="light" spaceTop="none" aria-labelledby={hasUses ? "case-uses-title" : undefined} aria-label={hasUses ? undefined : "Tools"}>
      <Container>
        {hasUses ? (
          <>
            <SectionHeading title="Where these images go" titleId="case-uses-title" />
            <Stagger as="ul" className="mt-stack grid grid-cols-1 gap-x-gap gap-y-8 md:grid-cols-3">
              {project.usedFor.map((use) => (
                <StaggerItem as="li" key={use} className="border-t border-hairline pt-6">
                  <h3 className="type-h4">{use}</h3>
                  <p className="type-body mt-2 text-fg-muted">
                    {use === "Web shop" && !hasPackshot ? WEB_SHOP_TEXT_WITHOUT_PACKSHOT : USE_TEXT[use]}
                  </p>
                </StaggerItem>
              ))}
            </Stagger>
          </>
        ) : null}
        {tools ? (
          <dl className={hasUses ? "mt-stack" : undefined}>
            <dt className="type-label text-fg-muted">Tools</dt>
            <dd className="type-body mt-1">{tools}</dd>
          </dl>
        ) : null}
      </Container>
    </Section>
  );
}
