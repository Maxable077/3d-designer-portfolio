import { INSTAGRAM_URL, LINKEDIN_COMPANY_URL, LINKEDIN_PERSONAL_URL } from "@/lib/site";

// The one file with studio facts and switches.
// Rule for every switch: empty or unconfirmed means the site renders nothing for it.
// The owner fills this file in; nothing else on the site needs to change.

export type PromiseId = "reply-time" | "revision-rounds" | "timeline-upfront";
export type StudioPromise = { id: PromiseId; title: string; text: string; confirmed: boolean };

export type Studio = {
  name: "Populique";
  label: string;
  headline: string;
  lead: string;
  about: string[];
  facts: string[];
  founder: { name: string | null; role: string | null; note: string[] | null; confirmed: boolean };
  portrait: { src: string | null; alt: string | null; confirmed: boolean };
  location: { display: string; country: "Netherlands"; countryCode: "NL"; city: string | null; cityConfirmed: boolean };
  company: { legalName: string | null; kvk: string | null; vat: string | null; address: string | null; confirmed: boolean };
  promises: StudioPromise[];
  testimonialsVerified: boolean;
  toolsConfirmed: boolean;
  bookingUrl: string | null;
  callMinutes: 20;
  whatsapp: string | null;
  availability: { text: "Available for new projects"; show: boolean };
  social: { instagram: string; linkedin: string | null };
};

function envValue(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

// Owner: fill in your name, role and a short signed note (one string per paragraph),
// then set confirmed to true. The name and note appear in "Who you work with", and the
// LinkedIn link switches on (the personal profile names you, so it stays off until then).
const founder: Studio["founder"] = { name: null, role: null, note: null, confirmed: false };

export const studio: Studio = {
  name: "Populique",
  label: "Product CGI & 3D rendering studio",
  headline: "Product visuals without the photoshoot.",

  // Owner: the old site did not say who makes the images or how many people you deal
  // with, so the lead says nothing about it. Once you confirm it, this can become
  // "A small, designer-led studio. You work directly with the person who makes the images."
  lead: "A small studio for product images.",

  // Unsigned studio text for the Studio page. Owner: rewrite freely, but add no claim
  // (numbers, clients, methods, guarantees) that is not confirmed elsewhere in this file.
  about: [
    "Populique is a small studio for product CGI. We make the images a product needs to be sold: packshots, lifestyle scenes, close-up details and short films.",
    "We are based in the Netherlands and take a project from the first brief to the final files.",
    "Most projects start from what you already have: CAD files, sketches, reference photos or a moodboard.",
  ],

  // Fixed facts, shown as plain statements. Owner: only add a fact you can back up
  // (for example "One point of contact", if that is how you work).
  facts: ["Eight concept studies published", "Based in the Netherlands"],

  founder,

  // Owner: put a real photo of yourself in public/, fill in its path (for example
  // "/portrait.jpg") and a description of it, run "node scripts/generate-media.mjs" so the
  // photo is added to src/data/media.ts, and only then set confirmed to true. Without that
  // run every page that shows the studio block fails to build. Never a generated portrait
  // or a silhouette.
  portrait: { src: null, alt: null, confirmed: false },

  // Owner: correct the city if needed and set cityConfirmed to true to show it
  // ("Based in Amsterdam, the Netherlands"). Until then only the country is shown.
  location: {
    display: "the Netherlands",
    country: "Netherlands",
    countryCode: "NL",
    city: "Amsterdam",
    cityConfirmed: false,
  },

  // Owner: legal name, KvK number, VAT number and business address, then confirmed: true.
  // They appear in the bottom row of the footer.
  company: { legalName: null, kvk: null, vat: null, address: null, confirmed: false },

  // Owner: set confirmed to true only for a promise you keep on every project, and make
  // sure the terms page says the same. A confirmed promise appears in the studio block,
  // next to the form, and switches on the matching FAQ entry.
  promises: [
    {
      id: "reply-time",
      title: "A reply within one business day",
      text: "Every brief gets a reply by email.",
      confirmed: false,
    },
    {
      id: "revision-rounds",
      title: "Two rounds of revisions included",
      text: "One round on shape and layout, one on light and materials.",
      confirmed: false,
    },
    {
      id: "timeline-upfront",
      title: "A clear timeline before work starts",
      text: "You know the schedule before the project begins.",
      confirmed: false,
    },
  ],

  // Owner: true once src/data/testimonials.ts holds real quotes that their authors approved.
  testimonialsVerified: false,

  // Owner: true once meta.tools of every project in src/data/projects.ts lists the software
  // that was really used. Tools then appear on the case pages.
  toolsConfirmed: false,

  // Set through NEXT_PUBLIC_BOOKING_URL (the older NEXT_PUBLIC_CALENDLY_URL also works).
  // Without it no "Book a call" link is shown anywhere.
  bookingUrl:
    envValue(process.env.NEXT_PUBLIC_BOOKING_URL) ?? envValue(process.env.NEXT_PUBLIC_CALENDLY_URL),
  callMinutes: 20,

  // Owner: a business WhatsApp number, digits only in international format without "+"
  // (for example "31612345678"). null hides the WhatsApp link.
  whatsapp: null,

  // Owner: set show to true while you are taking on new projects.
  availability: { text: "Available for new projects", show: false },

  // The company page when it exists (LINKEDIN_COMPANY_URL in src/lib/site.ts). The personal
  // profile is used only once the founder is confirmed; until then no LinkedIn link is shown.
  social: {
    instagram: INSTAGRAM_URL,
    linkedin:
      LINKEDIN_COMPANY_URL ?? (founder.confirmed && founder.name ? LINKEDIN_PERSONAL_URL : null),
  },
};

export function hasBooking(): boolean {
  return Boolean(studio.bookingUrl);
}

export function hasWhatsApp(): boolean {
  return Boolean(studio.whatsapp && /^\d{8,15}$/.test(studio.whatsapp));
}

export function hasPortrait(): boolean {
  return studio.portrait.confirmed && Boolean(studio.portrait.src);
}

export function hasFounder(): boolean {
  return studio.founder.confirmed && Boolean(studio.founder.name);
}

export function hasCompanyDetails(): boolean {
  const { confirmed, kvk, vat, legalName } = studio.company;
  return confirmed && Boolean(kvk || vat || legalName);
}

export function isPromiseConfirmed(id: PromiseId): boolean {
  return studio.promises.some((promise) => promise.id === id && promise.confirmed);
}

export function confirmedPromises(max = 4): StudioPromise[] {
  return studio.promises.filter((promise) => promise.confirmed).slice(0, Math.max(0, max));
}

export function locationLine(): string {
  const { city, cityConfirmed, display } = studio.location;
  return cityConfirmed && city ? `Based in ${city}, ${display}` : `Based in ${display}`;
}
