import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";

export type CaseOfferProps = {
  heading: string;
  body: string;
  cta: { label: string; href: string };
};

export function CaseOffer({ heading, body, cta }: CaseOfferProps) {
  return (
    <Section tone="alt" hideActionBar aria-labelledby="case-offer-title">
      <Container>
        <SectionHeading
          layout="split"
          title={heading}
          titleId="case-offer-title"
          intro={body}
          action={
            <ButtonLink href={cta.href} size="lg">
              {cta.label}
            </ButtonLink>
          }
        />
      </Container>
    </Section>
  );
}
