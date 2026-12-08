// One four-step process, used on the home page and the services page.
// youSend / youGet only restate what the site already said; null hides the line.

export type ProcessPhase = {
  number: "01" | "02" | "03" | "04";
  title: string;
  summary: string;
  youSend: string | null;
  youGet: string | null;
};

export const projectProcess: ProcessPhase[] = [
  {
    number: "01",
    title: "Brief & references",
    summary:
      "We agree on the product, what the images are for, the formats you need and how realistic they should look, before any production starts.",
    youSend: "A sketch, CAD file, photos or a moodboard",
    youGet: "A clear visual brief",
  },
  {
    number: "02",
    title: "Model & materials",
    summary:
      "Your product is built as a digital model, or your existing model is cleaned up. Materials are then matched to your CAD files, sketches, photos or moodboards.",
    youSend: null,
    youGet: "A clean product model with matched materials",
  },
  {
    number: "03",
    title: "Look development",
    summary:
      "Lighting, camera angles and styling are refined until every image follows the same direction.",
    youSend: null,
    youGet: "One consistent direction for the whole set",
  },
  {
    number: "04",
    title: "Final delivery",
    summary:
      "The final images or films are exported in the formats you need, with room for focused revisions.",
    youSend: null,
    youGet: "Final files for web, e-commerce, social and presentations",
  },
];
