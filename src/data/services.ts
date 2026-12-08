// ---------------------------------------------------------------------------
// The one service taxonomy, in buyer words. Header, home, services page, studio
// page and the brief builder all read this list.
// ---------------------------------------------------------------------------

export type ServiceId = "packshots" | "lifestyle" | "details" | "films" | "model";

export type Service = {
  id: ServiceId;
  name: string;
  short: string;
  description: string;
  youSend: string[];
  youGet: string[];
  example: { src: string; alt: string; projectSlug: string; isFilm: boolean } | null;
  emphasis: "primary" | "secondary";
};

// Same path as HERO_MEDIA.poster in src/data/media.ts. Written out here because this
// file is also read by client components and media.ts must stay on the server.
const FILM_POSTER = "/media/hero-aurora-v1-poster.jpg";

export const services: Service[] = [
  {
    id: "packshots",
    name: "Packshots",
    short: "Clean product images on a plain background, for product pages and marketplaces.",
    description:
      "Your product on a white or neutral background, shown clearly enough to be inspected before anyone reads the page. Front, side, detail and product-family views are set up the same way, so a whole range looks like it belongs together.",
    youSend: [
      "CAD files, technical drawings or reference photos with dimensions",
      "The views and background colours you need",
    ],
    youGet: [
      "Front, side, detail and product-family views",
      "PNG and JPG files, including crops with a transparent background",
    ],
    example: {
      src: "/project-nova-ecommerce.png",
      alt: "Frosted glass dropper bottle and cream jar with brass caps on a plain white background",
      projectSlug: "nova-pack",
      isFilm: false,
    },
    emphasis: "primary",
  },
  {
    id: "lifestyle",
    name: "Lifestyle scenes",
    short: "Your product in a setting that fits it: a kitchen, a living room, a shelf.",
    description:
      "Your product shown in use, in a room, a studio set or on a tabletop. These are the images for launches, website headers, lookbooks and social campaigns, made without arranging a location or a physical shoot.",
    youSend: [
      "CAD files, technical drawings or reference photos of the product",
      "A moodboard or references for the setting",
    ],
    youGet: [
      "Scenes with your product in a setting that suits it",
      "Wide, square and vertical crops of each scene",
    ],
    example: {
      src: "/project-forma-interior.png",
      alt: "Lounge chair with a walnut frame and light upholstery in a calm room with plaster walls",
      projectSlug: "forma-chair",
      isFilm: false,
    },
    emphasis: "primary",
  },
  {
    id: "details",
    name: "Detail images",
    short: "Close-ups of materials, finishes and the parts worth a second look.",
    description:
      "Close-ups that show materials, proportions and how the parts of a product fit together. They explain in one image what would otherwise take a paragraph of technical copy.",
    youSend: [
      "The same files as for your other images",
      "Material references: photos, sketches or a moodboard",
    ],
    youGet: [
      "Close-up stills of materials, finishes and parts",
      "Labelled frames for product pages and presentations",
    ],
    example: {
      src: "/project-aurora-gauge.png",
      alt: "Close-up of a round pressure gauge set into the brushed-steel front of an espresso machine",
      projectSlug: "aurora-espresso",
      isFilm: false,
    },
    emphasis: "primary",
  },
  {
    id: "films",
    name: "Product films",
    short: "Short, looping films for product pages, ads and social.",
    description:
      "Short product loops and reveals for websites, presentations and social media. Typical films are a turntable, a change of material or a look at how a mechanism works.",
    youSend: [
      "CAD files, technical drawings or reference photos of the product",
      "Where the film will be shown and the formats you need",
    ],
    youGet: ["A short film as an MP4 file", "Silent loops for the web and vertical versions for social"],
    example: {
      src: FILM_POSTER,
      alt: "Still from a product film: a brushed-steel espresso machine in close-up, with a pressure gauge and a walnut-handled portafilter",
      projectSlug: "aurora-espresso",
      isFilm: true,
    },
    emphasis: "primary",
  },
  {
    id: "model",
    name: "3D model",
    short: "A digital model of your product, ready to be used again for new images.",
    description:
      "Your product built as a digital model from CAD files, drawings or photos, or your existing model cleaned up and given materials. Once it exists, it can be used again for packshots, lifestyle scenes, close-ups and film frames.",
    youSend: ["CAD files (STEP, IGES or Fusion 360), technical drawings, or reference photos with dimensions"],
    youGet: ["A cleaned-up model with materials, ready for new images"],
    example: null,
    emphasis: "secondary",
  },
];

export const onRequestExtras: string[] = ["360° views", "AR-ready files (glTF, USDZ)"];

export const imageDestinations: string[] = [
  "Product pages",
  "Marketplaces",
  "Campaigns",
  "Social",
  "Print",
  "Presentations",
];

export type ComparisonRow = { topic: string; cgi: string; photoshoot: string };

export const cgiComparison: ComparisonRow[] = [
  {
    topic: "A product that does not exist yet",
    cgi: "Can be shown from CAD files, drawings or sketches, before there is a sample.",
    photoshoot: "Needs a finished sample or prototype in front of the camera.",
  },
  {
    topic: "Many colours or variants",
    cgi: "Colours and finishes are changed on the digital product, without making each variant.",
    photoshoot: "Every variant has to be produced, shipped and photographed.",
  },
  {
    topic: "Changes after the images are made",
    cgi: "The scene can be opened again to change a colour, an angle or a detail.",
    photoshoot: "A change usually means retouching or a new shoot.",
  },
  {
    topic: "People, food or animals in the shot",
    cgi: "Possible, but hard to make convincing and rarely worth the effort.",
    photoshoot: "The better choice. Real people, food and animals look right straight away.",
  },
  {
    topic: "Handmade products where every piece differs",
    cgi: "Shows one idealised version, not the differences between pieces.",
    photoshoot: "Shows the real piece, with the marks that make it one of a kind.",
  },
  {
    topic: "Speed for a single existing product",
    cgi: "The product has to be built digitally first, which takes time.",
    photoshoot: "Often faster when the product is finished and ready to shoot.",
  },
];

export const photoshootBetterWhen: string[] = [
  "The product already exists and you only need a handful of images.",
  "People, hands, food or animals are the heart of the picture.",
  "Each piece is handmade and the differences between pieces are the point.",
  "You need the product recorded exactly as it left the workshop or factory.",
];
