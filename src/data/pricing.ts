export type PricingPackage = {
  id: "focused" | "campaign" | "launch";
  name: string;
  summary: string;
  includes: string[];
  fromPrice: number | null;
};

// Owner: fill in fromPrice (whole euros, excluding VAT) for all three packages to switch
// the page from "Brief" to "Pricing". While any price is missing, no package card, price
// or "from" wording is shown anywhere. `includes` lists what a package contains; leave it
// empty until you have decided.
export const pricingPackages: PricingPackage[] = [
  {
    id: "focused",
    name: "Focused set",
    summary: "A small set of images for one product.",
    includes: [],
    fromPrice: null,
  },
  {
    id: "campaign",
    name: "Campaign set",
    summary: "Main, lifestyle and detail images for one product or product family.",
    includes: [],
    fromPrice: null,
  },
  {
    id: "launch",
    name: "Launch set",
    summary: "Images, crops and a short film for a launch.",
    includes: [],
    fromPrice: null,
  },
];

/** True only when every package has a real starting price. */
export function hasRealPrices(): boolean {
  return (
    pricingPackages.length > 0 &&
    pricingPackages.every(
      (pkg) => typeof pkg.fromPrice === "number" && Number.isFinite(pkg.fromPrice) && pkg.fromPrice > 0,
    )
  );
}

export function pricingNavLabel(): "Pricing" | "Brief" {
  return hasRealPrices() ? "Pricing" : "Brief";
}

const euroFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/** "From €1,200", or null when the package has no price. */
export function formatFromPrice(pkg: PricingPackage): string | null {
  if (typeof pkg.fromPrice !== "number" || !Number.isFinite(pkg.fromPrice) || pkg.fromPrice <= 0) {
    return null;
  }
  return `From ${euroFormat.format(pkg.fromPrice)}`;
}
