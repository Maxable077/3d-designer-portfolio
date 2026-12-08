import { pricingNavLabel } from "@/data/pricing";
import { hasBooking } from "@/data/studio";

// One site map for the header, the footer and the sitemap.

export type RouteId =
  | "home"
  | "work"
  | "services"
  | "studio"
  | "pricing"
  | "contact"
  | "privacy"
  | "terms"
  | "thank-you"
  | "book-a-call";

export type SiteRoute = {
  id: RouteId;
  path: string;
  label: string;
  header: boolean;
  footer: "explore" | "legal" | null;
  sitemap: boolean;
  priority: number;
  lastModified: string;
};

// lastModified is set by hand (ISO date) whenever the content of a page changes.
export const routes: SiteRoute[] = [
  { id: "home", path: "/", label: "Home", header: false, footer: null, sitemap: true, priority: 1, lastModified: "2026-12-08" },
  { id: "work", path: "/work", label: "Work", header: true, footer: "explore", sitemap: true, priority: 0.9, lastModified: "2026-12-08" },
  { id: "services", path: "/services", label: "Services", header: true, footer: "explore", sitemap: true, priority: 0.9, lastModified: "2026-12-08" },
  { id: "studio", path: "/about", label: "Studio", header: true, footer: "explore", sitemap: true, priority: 0.7, lastModified: "2026-12-08" },
  { id: "pricing", path: "/pricing", label: pricingNavLabel(), header: true, footer: "explore", sitemap: true, priority: 0.8, lastModified: "2026-12-08" },
  // Not in the header: the "Start a project" button already leads here.
  { id: "contact", path: "/contact", label: "Contact", header: false, footer: "explore", sitemap: true, priority: 0.8, lastModified: "2026-12-08" },
  // Not in a footer list: the footer's Contact column, the mobile menu and the contact
  // page link here through bookingCta(), so a second link under Explore would repeat it.
  { id: "book-a-call", path: "/book-a-call", label: "Book a call", header: false, footer: null, sitemap: false, priority: 0, lastModified: "2026-12-08" },
  { id: "privacy", path: "/privacy", label: "Privacy", header: false, footer: "legal", sitemap: true, priority: 0.2, lastModified: "2026-12-08" },
  { id: "terms", path: "/terms", label: "Terms", header: false, footer: "legal", sitemap: true, priority: 0.2, lastModified: "2026-12-08" },
  { id: "thank-you", path: "/thank-you", label: "", header: false, footer: null, sitemap: false, priority: 0, lastModified: "2026-12-08" },
];

export const MAIN_CTA = { label: "Start a project", href: "/contact" } as const;
export const WORK_CTA = { label: "See the work", href: "/work" } as const;

export function caseCta(slug: string): { label: "Start a project like this"; href: string } {
  return { label: "Start a project like this", href: `/contact?study=${encodeURIComponent(slug)}` };
}

export function bookingCta(): { label: "Book a call"; href: "/book-a-call" } | null {
  return hasBooking() ? { label: "Book a call", href: "/book-a-call" } : null;
}

export function headerNav(): SiteRoute[] {
  return routes.filter((route) => route.header);
}

export function footerNav(): { explore: SiteRoute[]; legal: SiteRoute[] } {
  return {
    explore: routes.filter((route) => route.footer === "explore"),
    legal: routes.filter((route) => route.footer === "legal"),
  };
}

export function sitemapRoutes(): SiteRoute[] {
  return routes.filter((route) => route.sitemap);
}

export function getRoute(id: RouteId): SiteRoute {
  const route = routes.find((entry) => entry.id === id);
  if (!route) throw new Error(`Unknown route id "${id}" (see src/data/navigation.ts).`);
  return route;
}
