import { isPromiseConfirmed, type PromiseId } from "@/data/studio";

// One source for every FAQ on the site: the visible text and the JSON-LD are the same.
// Answers only restate what the site already said. Questions whose honest answer depends
// on the owner (use of AI, prices, usage rights, payment, NDA) are left out on purpose:
// add them here once the owner has supplied the answer. An entry with `requires` is
// rendered only when that promise is confirmed in src/data/studio.ts.

export type FaqPage = "home" | "services" | "pricing" | "contact";
export type FaqEntry = { id: string; question: string; answer: string; pages: FaqPage[]; requires?: PromiseId };

export const faqEntries: FaqEntry[] = [
  {
    id: "start",
    question: "What do you need from me to start?",
    answer:
      "A sketch, a CAD file, a few reference photos or a clear moodboard is enough. The first step is always turning that into a clear visual brief.",
    pages: ["home", "services", "pricing"],
  },
  {
    id: "samples",
    question: "Do I need to send a physical product?",
    answer:
      "Usually not. We work from CAD files (STEP, IGES and similar), technical drawings, or reference photos with dimensions.",
    pages: ["home", "services", "contact"],
  },
  {
    id: "timeline",
    question: "How long does a project take?",
    answer:
      "Most product image projects take one to two weeks from brief to final delivery. Films and large sets can take three to four weeks.",
    pages: ["home", "pricing", "contact"],
  },
  {
    id: "cost",
    question: "How much does it cost?",
    answer:
      "It depends on how many images you need, what kind, and how complex the product is. Send a brief and we reply with a quote for your project.",
    pages: ["home", "pricing", "contact"],
  },
  {
    id: "reuse",
    question: "Can one product be used for several kinds of image?",
    answer:
      "Yes. Once your product has been built digitally, it can be used again for packshots, lifestyle scenes, close-ups and film frames.",
    pages: ["home", "services"],
  },
  {
    id: "cad",
    question: "Can you work from CAD files?",
    answer:
      "Yes. CAD and Fusion 360 files can be cleaned up, given materials and rendered, so the result looks like a finished product rather than a technical drawing.",
    pages: ["services"],
  },
  {
    id: "industries",
    question: "Do you only make furniture images?",
    answer:
      "No. Furniture and interiors are a strong fit, and the same way of working suits appliances, lighting, packaging, decor and technical products.",
    pages: ["services"],
  },
  {
    id: "ar",
    question: "Can I get files for AR or a 360° view?",
    answer:
      "On request. AR-ready files (glTF or USDZ) and 360° views can be added to a project; mention it in your brief.",
    pages: ["services"],
  },
  {
    id: "revisions",
    question: "How do revisions work?",
    answer:
      "Every project includes two rounds of revisions: one on shape and layout, one on light and materials.",
    pages: ["services", "pricing"],
    requires: "revision-rounds",
  },
];

/** Entries for one page, in the order of faqEntries, without entries whose promise is unconfirmed. */
export function faqsFor(page: FaqPage): FaqEntry[] {
  return faqEntries.filter(
    (entry) => entry.pages.includes(page) && (!entry.requires || isPromiseConfirmed(entry.requires)),
  );
}
