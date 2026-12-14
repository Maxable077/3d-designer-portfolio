import type { Metadata } from "next";
import { getRoute, type RouteId } from "@/data/navigation";
import { hasRealPrices } from "@/data/pricing";
import type { Project } from "@/data/projects";
import { hasFounder, studio } from "@/data/studio";
import { CONTACT_EMAIL, SITE_LOCALE, WEBSITE_URL } from "@/lib/site";

export const SITE_NAME = studio.name;

// "designer-led" (spec 11.12) is left out until the owner confirms it: the old site did not say it.
export const DEFAULT_DESCRIPTION = `${studio.headline} Packshots, lifestyle scenes, detail images and product films from a small studio.`;

export const DEFAULT_OG_IMAGE = "/media/og-default-v1.jpg";

type PageSeo = { title: string; description: string };

const PRICING_SEO: { prices: PageSeo; brief: PageSeo } = {
  prices: {
    title: "Pricing",
    description: "Starting prices for product CGI, and a short brief builder for a quote.",
  },
  brief: {
    title: "Send a brief",
    description: "Answer a few questions about your product and get a quote for product CGI.",
  },
};

/** The Pricing page is called "Send a brief" until every package has a real price. */
export function pageSeoPricing(): PageSeo {
  return hasRealPrices() ? PRICING_SEO.prices : PRICING_SEO.brief;
}

export const PAGE_SEO = {
  home: {
    title: "Product CGI & 3D rendering studio",
    description: DEFAULT_DESCRIPTION,
  },
  work: {
    title: "Work: product CGI concept studies",
    description:
      "Eight concept studies across products, interiors, manufacturing and architecture, three of them with a short film.",
  },
  services: {
    title: "Product CGI services: packshots, lifestyle scenes and films",
    description:
      "What we make, what you send, what you get, and when a photoshoot is the better choice.",
  },
  pricing: pageSeoPricing(),
  contact: {
    title: "Start a project",
    description:
      "Tell us about your product. A sketch, a CAD file or a few photos is enough to start.",
  },
  about: {
    title: "Studio",
    description: `A small studio for product CGI, based in ${studio.location.display}.`,
  },
  privacy: {
    title: "Privacy policy",
    description:
      "How Populique collects, uses and protects personal data when you visit this website or ask about product CGI.",
  },
  terms: {
    title: "Terms",
    description: "Terms for using the Populique website and for product CGI work by the studio.",
  },
  thankYou: {
    title: "Brief received",
    description: "Your brief has reached the studio.",
  },
  bookACall: {
    title: "Book a call",
    description: `Book a ${studio.callMinutes}-minute call about your product.`,
  },
} satisfies Record<string, PageSeo>;

export type PageSeoKey = keyof typeof PAGE_SEO;

const PAGE_ROUTE: Record<PageSeoKey, RouteId> = {
  home: "home",
  work: "work",
  services: "services",
  pricing: "pricing",
  contact: "contact",
  about: "studio",
  privacy: "privacy",
  terms: "terms",
  thankYou: "thank-you",
  bookACall: "book-a-call",
};

const NO_INDEX: ReadonlySet<PageSeoKey> = new Set<PageSeoKey>(["thankYou", "bookACall"]);

type PageMetadataOptions = {
  title: string;
  description?: string;
  path?: string;
  ogImage?: string;
  ogImageAlt?: string;
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = `${SITE_NAME} — product CGI studio`,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonicalPath = path || "/";
  const url = `${WEBSITE_URL}${canonicalPath === "/" ? "" : canonicalPath}`;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_GB",
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      // Every share image is a 1200x630 file from scripts/generate-media.mjs.
      images: [{ url: ogImage, width: 1200, height: 630, alt: ogImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

/** Metadata for a fixed page: title and description from PAGE_SEO, path from the site map. */
export function staticPageMetadata(key: PageSeoKey): Metadata {
  const seo = key === "pricing" ? pageSeoPricing() : PAGE_SEO[key];
  return createPageMetadata({
    title: seo.title,
    description: seo.description,
    path: getRoute(PAGE_ROUTE[key]).path,
    noIndex: NO_INDEX.has(key),
  });
}

export function projectPageSeo(project: Project): PageSeo {
  return {
    title: `${project.title}: ${project.industry.toLowerCase()} concept study`,
    description: project.shortDescription,
  };
}

/** Metadata for a case page (`/work/[slug]`). */
export function projectMetadata(project: Project): Metadata {
  const seo = projectPageSeo(project);
  return createPageMetadata({
    title: seo.title,
    description: seo.description,
    path: `/work/${project.slug}`,
    ogImage: `/media/og-${project.slug}-v1.jpg`,
    ogImageAlt: project.hero.alt,
  });
}

// Only facts that are confirmed in src/data/studio.ts reach the structured data:
// no city, founder, rating or award unless the owner has switched it on.
export function organizationJsonLd() {
  const { location, social } = studio;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${WEBSITE_URL}/#organization`,
    name: SITE_NAME,
    url: WEBSITE_URL,
    email: CONTACT_EMAIL,
    logo: `${WEBSITE_URL}/populique-app-icon-primary.svg`,
    image: `${WEBSITE_URL}${DEFAULT_OG_IMAGE}`,
    description: DEFAULT_DESCRIPTION,
    address: {
      "@type": "PostalAddress",
      addressCountry: location.countryCode,
      ...(location.cityConfirmed && location.city ? { addressLocality: location.city } : {}),
    },
    ...(hasFounder() && studio.founder.name
      ? { founder: { "@type": "Person", name: studio.founder.name } }
      : {}),
    knowsAbout: ["Product CGI", "3D product rendering", "Product visualisation", "Product films"],
    sameAs: [social.instagram, social.linkedin].filter((url): url is string => Boolean(url)),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${WEBSITE_URL}/#website`,
    name: SITE_NAME,
    url: WEBSITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: { "@id": `${WEBSITE_URL}/#organization` },
    inLanguage: SITE_LOCALE,
  };
}

/** Pass the same entries that are rendered on the page, so markup and visible text match. */
export function faqPageJsonLd(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function creativeWorkJsonLd(project: Project) {
  return {
    "@type": "CreativeWork",
    "@id": `${WEBSITE_URL}/work/${project.slug}#creativework`,
    name: project.title,
    headline: project.title,
    description: project.shortDescription,
    url: `${WEBSITE_URL}/work/${project.slug}`,
    image: `${WEBSITE_URL}${project.hero.src}`,
    creator: { "@id": `${WEBSITE_URL}/#organization` },
    genre: project.industry,
    inLanguage: SITE_LOCALE,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${WEBSITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function projectStructuredData(project: Project) {
  return [breadcrumbJsonLd(projectBreadcrumbs(project)), creativeWorkJsonLd(project)];
}

export function projectBreadcrumbs(project: Project) {
  return [
    { name: "Home", path: "/" },
    { name: "Work", path: "/work" },
    { name: project.title, path: `/work/${project.slug}` },
  ];
}

/** Structured data for the work overview: the list of concept studies. */
export function workListJsonLd(projects: readonly Project[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: project.title,
      url: `${WEBSITE_URL}/work/${project.slug}`,
    })),
  };
}

export function bingVerificationMetadata(): Metadata["verification"] | undefined {
  const code = process.env.BING_SITE_VERIFICATION?.trim();
  if (!code) return undefined;
  return {
    other: {
      "msvalidate.01": code,
    },
  };
}
