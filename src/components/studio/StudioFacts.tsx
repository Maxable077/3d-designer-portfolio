import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { projectTools, projectsInOrder } from "@/data/projects";
import { studio } from "@/data/studio";
import { cn } from "@/lib/utils";

// projectTools() returns null until studio.toolsConfirmed is set, so this list
// stays empty (and the line below is not rendered) until the owner confirms it.
function confirmedTools(): string[] {
  const names = new Set<string>();
  for (const project of projectsInOrder()) {
    const tools = projectTools(project);
    if (!tools) continue;
    for (const tool of tools.split(",")) {
      const name = tool.trim();
      if (name) names.add(name);
    }
  }
  return [...names];
}

export function StudioFacts(): React.JSX.Element | null {
  const facts = studio.facts;
  const tools = confirmedTools();

  if (facts.length === 0 && tools.length === 0) return null;

  return (
    <Section tone="alt" aria-label="Studio facts">
      <Container>
        {facts.length > 0 ? (
          <Stagger as="ul" className="grid md:auto-cols-fr md:grid-flow-col">
            {facts.map((fact, index) => (
              <StaggerItem
                as="li"
                key={fact}
                className={cn(
                  "border-hairline py-6 max-md:first:pt-0 max-md:last:pb-0 md:px-8 md:py-2 md:first:pl-0 md:last:pr-0",
                  index > 0 && "border-t md:border-t-0 md:border-l",
                )}
              >
                <p className="type-h3">{fact}</p>
              </StaggerItem>
            ))}
          </Stagger>
        ) : null}

        {tools.length > 0 ? (
          <p
            className={cn(
              "type-small text-fg-muted",
              facts.length > 0 && "mt-stack border-t border-hairline pt-6",
            )}
          >
            Tools: {tools.join(", ")}
          </p>
        ) : null}
      </Container>
    </Section>
  );
}
