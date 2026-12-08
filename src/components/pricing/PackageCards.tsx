import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ButtonLink } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Heading";
import { formatFromPrice, hasRealPrices, pricingPackages } from "@/data/pricing";

export type PackageCardsProps = { className?: string };

/** The three packages with their from-prices. Renders nothing until every package has a real price. */
export function PackageCards({ className }: PackageCardsProps): React.JSX.Element | null {
  if (!hasRealPrices()) return null;

  return (
    <div className={className}>
      <Stagger as="ul" className="grid gap-gap lg:grid-cols-3">
        {pricingPackages.map((pkg) => {
          const price = formatFromPrice(pkg);
          return (
            <StaggerItem
              key={pkg.id}
              as="li"
              className="flex flex-col rounded-card border border-hairline p-6 md:p-8"
            >
              {/* An h2 in the outline (the page has no heading above the cards), sized as a card title. */}
              <Heading level={2} size="h3">
                {pkg.name}
              </Heading>
              <Text muted className="mt-3">
                {pkg.summary}
              </Text>
              {price ? <p className="type-h3 mt-6">{price}</p> : null}
              {pkg.includes.length > 0 ? (
                <ul className="mt-6 border-t border-hairline">
                  {pkg.includes.map((item) => (
                    <li key={item} className="type-small border-b border-hairline py-3">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-auto pt-8">
                <ButtonLink
                  variant="secondary"
                  href={`/contact?package=${pkg.id}`}
                  aria-label={`Start with this: ${pkg.name}`}
                >
                  Start with this
                </ButtonLink>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
      <p className="type-small mt-6 text-fg-muted">Prices exclude VAT.</p>
    </div>
  );
}
