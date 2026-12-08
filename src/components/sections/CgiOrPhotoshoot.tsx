import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { Heading, SectionHeading } from "@/components/ui/Heading";
import { Section, type SectionTone } from "@/components/ui/Section";
import { cgiComparison, photoshootBetterWhen } from "@/data/services";

export type CgiOrPhotoshootProps = {
  heading?: string;
  intro?: string;
  tone?: SectionTone;
  id?: string;
};

const COLUMN_CGI = "CGI";
const COLUMN_PHOTOSHOOT = "Photoshoot";

// Under 768px the cells stack inside a card and carry their own visible label.
// The label is hidden from assistive technology: the column header already names the cell.
function CellLabel({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="type-label mb-1 block text-fg-muted md:hidden">
      {children}
    </span>
  );
}

export function CgiOrPhotoshoot({
  heading = "CGI or a photoshoot?",
  intro = "CGI is not always the better choice. This is how we would decide.",
  tone = "light",
  id,
}: CgiOrPhotoshootProps) {
  const titleId = `${id ?? "cgi-or-photoshoot"}-title`;

  return (
    <Section tone={tone} id={id} aria-labelledby={titleId}>
      <Container>
        <SectionHeading title={heading} titleId={titleId} intro={intro} layout="split" />

        {cgiComparison.length > 0 ? (
          <Reveal className="mt-stack">
            {/*
              One real table. The explicit roles keep the table semantics when the
              rows are laid out as cards (display: block) on small screens.
            */}
            <table role="table" className="block w-full border-collapse text-left md:table">
              <caption className="sr-only">
                CGI and a photoshoot compared, situation by situation
              </caption>
              <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
                <tr role="row" className="md:border-b md:border-hairline">
                  <th role="columnheader" scope="col" className="md:w-[28%] md:pb-4 md:pr-gap">
                    <span className="sr-only">Situation</span>
                  </th>
                  <th
                    role="columnheader"
                    scope="col"
                    className="type-label text-left text-fg-muted md:w-[36%] md:pb-4 md:pr-gap"
                  >
                    {COLUMN_CGI}
                  </th>
                  <th
                    role="columnheader"
                    scope="col"
                    className="type-label text-left text-fg-muted md:w-[36%] md:pb-4"
                  >
                    {COLUMN_PHOTOSHOOT}
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="flex flex-col gap-gap md:table-row-group">
                {cgiComparison.map((row) => (
                  <tr
                    key={row.topic}
                    role="row"
                    className="block rounded-card border border-hairline p-5 md:table-row md:rounded-none md:border-0 md:border-b md:p-0"
                  >
                    <th
                      role="rowheader"
                      scope="row"
                      className="type-h4 block text-left md:table-cell md:py-6 md:pr-gap md:align-top"
                    >
                      {row.topic}
                    </th>
                    <td
                      role="cell"
                      className="type-body mt-4 block md:mt-0 md:table-cell md:py-6 md:pr-gap md:align-top"
                    >
                      <CellLabel>{COLUMN_CGI}</CellLabel>
                      {row.cgi}
                    </td>
                    <td
                      role="cell"
                      className="type-body mt-4 block md:mt-0 md:table-cell md:py-6 md:align-top"
                    >
                      <CellLabel>{COLUMN_PHOTOSHOOT}</CellLabel>
                      {row.photoshoot}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        ) : null}

        {photoshootBetterWhen.length > 0 ? (
          <div className="grid-site mt-stack gap-y-6">
            <Heading level={3} className="col-span-full lg:col-span-5">
              A photoshoot is the better choice when
            </Heading>
            <Stagger
              as="ul"
              className="col-span-full border-t border-hairline lg:col-span-6 lg:col-start-7"
            >
              {photoshootBetterWhen.map((item) => (
                <StaggerItem
                  as="li"
                  key={item}
                  className="type-body border-b border-hairline py-4"
                >
                  {item}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
