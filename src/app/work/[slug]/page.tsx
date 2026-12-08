import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { CaseGallery } from "@/components/work/CaseGallery";
import { CaseHero } from "@/components/work/CaseHero";
import { CaseNav } from "@/components/work/CaseNav";
import { CaseOffer } from "@/components/work/CaseOffer";
import { CaseUses } from "@/components/work/CaseUses";
import { caseCta } from "@/data/navigation";
import { getProjectBySlug, projects } from "@/data/projects";
import { projectMetadata, projectStructuredData } from "@/lib/seo";

type CasePageProps = { params: Promise<{ slug: string }> };

// Only the studies in the data exist; every other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: CasePageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return project ? projectMetadata(project) : {};
}

export default async function CasePage({ params }: CasePageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <>
      <CaseHero project={project} />
      {project.story.length > 0 ? (
        <Section tone="light" spaceTop="none" aria-labelledby="case-story-title">
          <Container>
            <div className="grid-site gap-y-6">
              <Heading level={2} size="h3" id="case-story-title" className="col-span-full lg:col-span-4">
                About this study
              </Heading>
              <Reveal className="col-span-full flex max-w-text flex-col gap-5 lg:col-span-7 lg:col-start-6">
                {project.story.map((paragraph, index) => (
                  <p key={index} className={index === 0 ? "type-lead" : "type-body"}>
                    {paragraph}
                  </p>
                ))}
              </Reveal>
            </div>
          </Container>
        </Section>
      ) : null}
      <CaseGallery project={project} />
      <CaseUses project={project} />
      <CaseOffer
        heading="Want images like these for your product?"
        body="Tell us what you sell and where the images will be used."
        cta={caseCta(project.slug)}
      />
      <CaseNav slug={project.slug} />
      <JsonLd data={projectStructuredData(project)} />
    </>
  );
}
