import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section, type SectionTone } from "@/components/ui/Section";
import { projectProcess, type ProcessPhase } from "@/data/process";
import { cn } from "@/lib/utils";

export type ProcessStepsProps = {
  heading?: string;
  label?: string;
  detail?: "summary" | "full";
  progressLine?: boolean;
  tone?: SectionTone;
  id?: string;
  action?: React.ReactNode;
};

function SummaryStep({ phase }: { phase: ProcessPhase }) {
  return (
    <StaggerItem as="li" className="border-t border-hairline pt-5">
      <p className="type-caption text-fg-muted">{phase.number}</p>
      <h3 className="type-h3 mt-4">{phase.title}</h3>
      <p className="type-body mt-3 text-fg-muted">{phase.summary}</p>
    </StaggerItem>
  );
}

function FullStep({ phase }: { phase: ProcessPhase }) {
  const hasExchange = Boolean(phase.youSend || phase.youGet);

  return (
    <StaggerItem as="li" className="grid-site gap-y-4 border-t border-hairline py-8 lg:py-10">
      <div className="col-span-full lg:col-span-4">
        <p className="type-caption text-fg-muted">{phase.number}</p>
        <h3 className="type-h3 mt-3">{phase.title}</h3>
      </div>
      <div className="col-span-full lg:col-span-7 lg:col-start-6">
        <p className="type-body max-w-text">{phase.summary}</p>
        {hasExchange ? (
          <dl className="mt-6 grid gap-x-gap gap-y-6 sm:grid-cols-2">
            {phase.youSend ? (
              <div>
                <dt className="type-label text-fg-muted">What you send</dt>
                <dd className="type-body mt-2">{phase.youSend}</dd>
              </div>
            ) : null}
            {phase.youGet ? (
              <div>
                <dt className="type-label text-fg-muted">What you get</dt>
                <dd className="type-body mt-2">{phase.youGet}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </StaggerItem>
  );
}

export function ProcessSteps({
  heading = "How a project runs",
  label = "Process",
  detail = "summary",
  progressLine = false,
  tone = "alt",
  id = "process",
  action,
}: ProcessStepsProps) {
  const titleId = `${id}-title`;
  const full = detail === "full";

  return (
    <Section tone={tone} id={id} aria-labelledby={titleId}>
      <Container>
        <SectionHeading label={label} title={heading} titleId={titleId} action={action} />
        {/* The wrapper is the element whose scroll progress the line follows. */}
        <div className={cn("relative mt-stack", progressLine && "pl-6 md:pl-10")}>
          {progressLine ? (
            <ScrollProgress axis="y" className="absolute inset-y-0 left-0" />
          ) : null}
          <Stagger
            as="ol"
            className={
              full
                ? "border-b border-hairline"
                : "grid gap-x-gap gap-y-stack md:grid-cols-2 lg:grid-cols-4"
            }
          >
            {projectProcess.map((phase) =>
              full ? (
                <FullStep key={phase.number} phase={phase} />
              ) : (
                <SummaryStep key={phase.number} phase={phase} />
              ),
            )}
          </Stagger>
        </div>
      </Container>
    </Section>
  );
}
