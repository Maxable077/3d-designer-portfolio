import { StudyCard } from "@/components/home/StudyCard";
import { StickyStack } from "@/components/motion/StickyStack";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { getRoute } from "@/data/navigation";
import { homeProjects } from "@/data/projects";

const TITLE_ID = "work-title";

export function SelectedStudies() {
  const studies = homeProjects();
  if (studies.length === 0) return null;

  return (
    // Same tone as the statement above it, so the top padding is dropped.
    <Section
      id="work"
      tone="light"
      spaceTop="none"
      aria-labelledby={TITLE_ID}
      className="scroll-mt-(--header-h)"
    >
      <Container>
        <SectionHeading
          label="Work"
          title="Selected studies"
          titleId={TITLE_ID}
          action={<TextLink href={getRoute("work").path}>See all work</TextLink>}
        />
        <StickyStack
          className="mt-stack"
          items={studies.map((project) => (
            <StudyCard key={project.slug} project={project} />
          ))}
        />
      </Container>
    </Section>
  );
}
