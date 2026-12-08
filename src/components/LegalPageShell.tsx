import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { hasCompanyDetails, studio } from "@/data/studio";

type LegalPageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  children: ReactNode;
};

export function LegalPageShell({
  eyebrow,
  title,
  description,
  lastUpdated,
  children,
}: LegalPageShellProps) {
  return (
    <>
      <PageHero
        size="compact"
        label={eyebrow}
        titleLines={[title]}
        intro={description}
        meta={`Last updated ${lastUpdated}`}
      />
      <Section tone="light" spaceTop="none">
        <Container size="text">
          <article data-no-closing-cta className="legal-content">
            {children}
          </article>
        </Container>
      </Section>
    </>
  );
}

export type LegalContentsItem = { id: string; title: string };

/** The "On this page" list. Its numbers match the numbered section headings. */
export function LegalContents({ items }: { items: LegalContentsItem[] }) {
  return (
    <nav aria-labelledby="on-this-page" className="flex flex-col gap-4 border-b border-hairline pb-10">
      <h2 id="on-this-page">On this page</h2>
      {/* On touch screens each link is a 44px row; the list gap is dropped so the rows do not drift apart. */}
      <ol className="pointer-coarse:gap-0">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
            >
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

type LegalSectionProps = {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
};

export function LegalSection({ id, number, title, children }: LegalSectionProps) {
  return (
    // The offset keeps the heading clear of the fixed header after a jump from the list.
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[calc(var(--header-h)+1.5rem)]">
      <h2 id={`${id}-title`}>
        {number}. {title}
      </h2>
      {children}
    </section>
  );
}

/** Registered company details. Renders nothing until the owner confirms them in studio.ts. */
export function LegalCompanyDetails() {
  if (!hasCompanyDetails()) return null;

  const { legalName, kvk, vat, address } = studio.company;
  const rows = [
    legalName ? `Legal name: ${legalName}` : null,
    address ? `Address: ${address}` : null,
    kvk ? `KvK number: ${kvk}` : null,
    vat ? `VAT number: ${vat}` : null,
  ].filter((row): row is string => row !== null);

  return (
    <ul>
      {rows.map((row) => (
        <li key={row}>{row}</li>
      ))}
    </ul>
  );
}
