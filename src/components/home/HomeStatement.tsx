import { ScrollFillText } from "@/components/motion/ScrollFillText";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

const STATEMENT =
  "We make the images a product needs to sell: packshots, lifestyle scenes, close-up details and short films, without booking a studio, shipping samples or waiting for a shoot day.";

export function HomeStatement() {
  return (
    <Section tone="light">
      <Container size="narrow">
        <ScrollFillText text={STATEMENT} className="type-statement" />
      </Container>
    </Section>
  );
}
