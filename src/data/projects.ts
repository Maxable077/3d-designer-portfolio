import { studio } from "@/data/studio";
import type { AspectRatio } from "@/lib/utils";

export interface ProjectMeta {
  category: string;
  /** Unverified. New UI reads projectTools() only, which stays empty until studio.toolsConfirmed. */
  tools: string;
  role: string;
  year: number;
  status: string;
}

export const CONCEPT_LABEL = "Concept study";

export type ProjectImageKind = "hero" | "scene" | "detail" | "packshot" | "lineup" | "social";

export type ProjectImage = {
  /** Key in mediaImages (the public path). */
  src: string;
  /** What is visible; no claim about how the image was made. */
  alt: string;
  /** Short and factual. The page adds the figure number. */
  caption: string;
  kind: ProjectImageKind;
  /** The file's real ratio. */
  ratio: AspectRatio;
  /** Two consecutive "half" images form a pair. */
  layout: "full" | "half";
  /** false = stays in the data, is never rendered. */
  shown: boolean;
};

export type ProjectUse = "Web shop" | "Campaign" | "Social";

/** A looping film that plays over the hero image on the case page. */
export type ProjectFilm = {
  /** 1280x720 MP4 under /media (versioned name: /media/ is cached for a year). */
  src: string;
  /** 854x480 MP4 for phones. */
  mobileSrc: string;
};

export interface Project {
  slug: string;
  title: string;
  shortDescription: string;
  thumbnailUrl?: string;
  meta: ProjectMeta;
  label: typeof CONCEPT_LABEL;
  industry: string;
  /** 1..n, order on the work page. */
  order: number;
  onHome: boolean;
  hero: ProjectImage;
  /** Optional: the hero image is its poster and stays visible without motion. */
  film?: ProjectFilm;
  gallery: ProjectImage[];
  /** Two or three paragraphs: what the study is and what the images show. */
  story: string[];
  /** Only uses that the shown images really cover. */
  usedFor: ProjectUse[];
}

type ProjectData = Omit<Project, "label">;

const STATUS = CONCEPT_LABEL;
const ROLE = "Visual direction and image production";

// An image is hidden (shown: false) when it shows a visibly different design from the
// project's hero. Hidden images stay here so the owner can bring them back once a
// consistent set exists.
const studies: ProjectData[] = [
  {
    slug: "nolde-earbuds",
    title: "NOLDE Earbuds",
    shortDescription:
      "A wireless earbud concept in ivory and champagne aluminium, shown in a short film and a studio still.",
    thumbnailUrl: "/project-nolde-hero.jpg",
    meta: {
      category: "Product film",
      tools: "Blender, Cycles",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Consumer electronics",
    order: 1,
    onHome: false,
    hero: {
      src: "/project-nolde-hero.jpg",
      alt: "Ivory charging case on a glossy black plinth with two earbuds floating beside it, one showing a champagne aluminium face, in a dark studio",
      caption: "NOLDE Earbuds and case on a black plinth",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    film: {
      src: "/media/film-nolde-v1-1280.mp4",
      mobileSrc: "/media/film-nolde-v1-854.mp4",
    },
    gallery: [
      {
        src: "/project-nolde-closeup.jpg",
        alt: "Close-up of an earbud with a champagne aluminium face, a fine NOLDE wordmark and turned grooves catching the light",
        caption: "Frame from the film, the aluminium face up close",
        kind: "detail",
        ratio: "16/9",
        layout: "full",
        shown: true,
      },
      {
        src: "/project-nolde-clay.jpg",
        alt: "The same earbuds and charging case in one matt grey material on a dark plinth",
        caption: "Clay render, form and light without materials",
        kind: "detail",
        ratio: "16/9",
        layout: "full",
        shown: true,
      },
    ],
    story: [
      "NOLDE is a concept study for wireless earbuds and their charging case. The brand is invented for the study. The aim was a small object that feels calm and precise: ivory plastic with a thin gloss, and a face of champagne aluminium on each earbud.",
      "The film is seven seconds long. It starts close on one earbud, where the turned grooves in the aluminium catch a moving light, and ends on the case on a glossy black plinth with both earbuds floating beside it.",
      "The main image shows the full set in the same studio light. The last image is a clay render of that scene: one matt grey material on everything, so only form and light remain.",
    ],
    usedFor: ["Campaign"],
  },
  {
    slug: "timber-robot-cell",
    title: "Timber Robot Cell",
    shortDescription:
      "A robot cell for timber-frame building: a six-axis robot lifts a laminated beam onto a work table, in a short film.",
    thumbnailUrl: "/project-robotfabriek-hero.jpg",
    meta: {
      category: "Industrial film",
      tools: "Blender, Cycles",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Manufacturing",
    order: 2,
    onHome: true,
    hero: {
      src: "/project-robotfabriek-hero.jpg",
      alt: "White six-axis robot holding a laminated timber beam above a work table in a bright hall, with a timber-frame module and an open door to a truck and autumn trees",
      caption: "The robot lifting a beam onto the work table",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    film: {
      src: "/media/film-robotfabriek-v1-1280.mp4",
      mobileSrc: "/media/film-robotfabriek-v1-854.mp4",
    },
    gallery: [
      {
        src: "/project-robotfabriek-pick.jpg",
        alt: "The robot reaching out with its vacuum gripper over a stack of laminated beams",
        caption: "Frame from the film, reaching for the stack",
        kind: "scene",
        ratio: "16/9",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-robotfabriek-placed.jpg",
        alt: "The robot at rest after placing the beam, with stacked timber in front and a truck outside the open roller door",
        caption: "Frame from the film, the cell at rest",
        kind: "scene",
        ratio: "16/9",
        layout: "half",
        shown: true,
      },
    ],
    story: [
      "Timber Robot Cell is a concept study for a small factory that builds timber-frame wall elements. The robot and the hall were designed for the study and are not based on an existing brand.",
      "In the ten-second film a white six-axis robot with a vacuum gripper picks a laminated beam from a stack and lays it on the work table for a wall element. A half-built timber-frame module stands to the side, and through the open roller door a truck waits under autumn trees.",
      "The main image is the moment the beam is lifted clear. The two frames below show the robot reaching for the stack and the cell at rest once the beam is placed.",
    ],
    usedFor: ["Campaign"],
  },
  {
    slug: "forest-villa",
    title: "Forest Villa",
    shortDescription:
      "A low glass house on a slope in an autumn forest, lit from within on a misty day, in a short film.",
    thumbnailUrl: "/project-villa-hero.jpg",
    meta: {
      category: "Architectural film",
      tools: "Blender, Cycles",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Architecture",
    order: 3,
    onHome: false,
    hero: {
      src: "/project-villa-hero.jpg",
      alt: "Low dark house with long glass walls, lit from within, on a grassy slope with stepping stones and a wet driveway, under autumn trees in mist",
      caption: "Forest Villa on a misty autumn day",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    film: {
      src: "/media/film-villa-v1-1280.mp4",
      mobileSrc: "/media/film-villa-v1-854.mp4",
    },
    gallery: [
      {
        src: "/project-villa-approach.jpg",
        alt: "Wider view of the house from the wet driveway, with fallen leaves, puddles and round shrubs in the foreground",
        caption: "Frame from the film, the approach from the driveway",
        kind: "scene",
        ratio: "16/9",
        layout: "full",
        shown: true,
      },
    ],
    story: [
      "Forest Villa is a concept study for a single-storey house on a slope in a mixed forest. Long glass walls under a thin flat roof open the living spaces to the trees.",
      "The eight-second film moves slowly from the wet driveway towards the house. Inside, warm lamps light a dining area, a wall of shelves and a living room. Outside, stepping stones climb the lawn beside a sloping stone wall.",
      "The main image is the last frame of the film, closest to the house. The frame below is the first one: the wider approach, with fallen leaves and puddles on the driveway.",
    ],
    usedFor: ["Campaign"],
  },
  {
    slug: "aurora-espresso",
    title: "Aurora Espresso",
    shortDescription:
      "An espresso machine concept in brushed steel and ribbed walnut, shown on a stone worktop and in close-up.",
    thumbnailUrl: "/project-espresso-v2.png",
    meta: {
      category: "Product visualisation",
      tools: "Blender, Fusion 360, Octane",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Appliances",
    order: 4,
    onHome: true,
    hero: {
      src: "/project-espresso-v2.png",
      alt: "Brushed-steel espresso machine with a pressure gauge and a ribbed walnut side panel on a stone worktop in warm daylight",
      caption: "Aurora Espresso on a stone worktop in warm daylight",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    gallery: [
      {
        src: "/project-aurora-gauge.png",
        alt: "Close-up of the round pressure gauge set into the brushed-steel front of the espresso machine",
        caption: "Detail, pressure gauge in brushed steel",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-aurora-walnut-detail.png",
        alt: "Close-up of a corner where the ribbed walnut side panel meets a bevelled metal edge",
        caption: "Detail, ribbed walnut and bevelled metal edge",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-aurora-material-detail.png",
        alt: "Close-up of ribbed walnut set under the brushed-steel body, with the group head beside it",
        caption: "Detail, brushed steel and ribbed walnut",
        kind: "detail",
        ratio: "4/3",
        layout: "full",
        shown: true,
      },
      {
        src: "/project-aurora-exploded-view.png",
        alt: "Exploded view of an espresso machine with its steel shell, walnut panels, water tank and drip tray apart",
        caption: "Exploded view",
        kind: "detail",
        ratio: "3/4",
        layout: "half",
        shown: false,
      },
      {
        src: "/project-aurora-side-view.png",
        alt: "Side view of an espresso machine with a walnut panel on a plain light background",
        caption: "Side view",
        kind: "packshot",
        ratio: "3/4",
        layout: "half",
        shown: false,
      },
      {
        src: "/project-aurora-animation-still.png",
        alt: "Espresso machine in a dark setting with streaks of warm light behind it",
        caption: "Still in a dark setting",
        kind: "scene",
        ratio: "16/9",
        layout: "full",
        shown: false,
      },
    ],
    story: [
      "Aurora Espresso is a concept study for a compact espresso machine. The idea behind it is a kitchen appliance that feels precise and technical without losing the warmth of an object made for the home.",
      "The body is brushed steel, with a round pressure gauge and three small switches on the front. A ribbed walnut panel covers the side, and the same wood returns in the handle of the portafilter. The main image places the machine on a stone worktop in warm daylight, with cups on top and a tamper beside it.",
      "Three close-ups follow: the gauge set into the steel front, a corner where walnut meets a bevelled metal edge, and ribbed wood next to the group head. Together they show how the materials sit against each other at close range.",
    ],
    usedFor: ["Web shop", "Campaign"],
  },
  {
    slug: "forma-chair",
    title: "Forma Chair",
    shortDescription:
      "A lounge chair concept with a walnut frame and light upholstery, shown in a calm interior and in close-up.",
    thumbnailUrl: "/project-forma-chair-v2.png",
    meta: {
      category: "Furniture visualisation",
      tools: "Blender, Marvelous Designer, Corona Render",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Furniture",
    order: 5,
    onHome: true,
    hero: {
      src: "/project-forma-chair-v2.png",
      alt: "Lounge chair with a curved walnut frame and cream textured upholstery in a calm living room with a stone table",
      caption: "Forma Chair in a calm living room",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    gallery: [
      {
        src: "/project-forma-interior.png",
        alt: "Lounge chair with a walnut frame and light upholstery in a plaster-walled room with a vase of dried branches",
        caption: "The chair in a quiet interior with soft daylight",
        kind: "scene",
        ratio: "4/3",
        layout: "full",
        shown: true,
      },
      {
        src: "/project-forma-wood-joint.png",
        alt: "Close-up of the walnut frame where the armrest meets the front leg, with upholstery behind it",
        caption: "Detail, walnut armrest joint",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-forma-upholstery-detail.png",
        alt: "Close-up of the woven seat cushion with a piped seam, resting on the walnut frame",
        caption: "Detail, woven upholstery and piped seam",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-forma-side-view.png",
        alt: "Side view of a lounge chair with a slim walnut frame and flat armrests on a plain background",
        caption: "Side view",
        kind: "packshot",
        ratio: "3/4",
        layout: "half",
        shown: false,
      },
      {
        src: "/project-forma-front-view.png",
        alt: "Front view of a lounge chair with a walnut frame and woven cushions on a plain background",
        caption: "Front view",
        kind: "packshot",
        ratio: "3/4",
        layout: "half",
        shown: false,
      },
      {
        src: "/project-forma-material-palette.png",
        alt: "Bent walnut sample, a fabric swatch and a travertine tile laid out next to a chair",
        caption: "Material palette",
        kind: "detail",
        ratio: "4/3",
        layout: "full",
        shown: false,
      },
      {
        src: "/project-forma-line-view.png",
        alt: "Line drawing of a lounge chair frame over a faint image of its cushions",
        caption: "Line view",
        kind: "detail",
        ratio: "4/3",
        layout: "full",
        shown: false,
      },
    ],
    story: [
      "Forma Chair is a concept study for a lounge chair. It looks at how soft upholstery and a wooden frame can share one calm shape, and how that shape sits in a quiet room.",
      "The chair has a curved walnut frame and light, textured upholstery. In the main image it stands in a living room with a stone table, a plaster wall and daylight from a tall window. A second scene shows it in an almost empty interior, where the frame and its shadow carry the picture.",
      "Two close-ups complete the set: the joint where the armrest meets the front leg, and the woven seat cushion with its piped seam against the wood. They show the grain of the walnut and the weave of the fabric at close range.",
    ],
    usedFor: ["Web shop", "Campaign"],
  },
  {
    slug: "luma-light",
    title: "Luma Light",
    shortDescription:
      "A table lamp concept in brushed brass and opal glass, lit by its own warm glow.",
    thumbnailUrl: "/project-luma-light-v2.png",
    meta: {
      category: "Lighting visualisation",
      tools: "Blender, Fusion 360, KeyShot",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Lighting",
    order: 6,
    onHome: true,
    hero: {
      src: "/project-luma-light-v2.png",
      alt: "Table lamp with a brushed brass shell and a glowing opal glass diffuser on a stone shelf in warm light",
      caption: "Luma Light on a stone shelf, lit from within",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    gallery: [
      {
        src: "/project-luma-opal-diffuser-detail.png",
        alt: "Close-up of the glowing opal glass diffuser sitting inside its brushed brass shell",
        caption: "Detail, opal glass diffuser",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-luma-brass-base-detail.png",
        alt: "Close-up of the brushed brass base beneath the glowing diffuser, on a stone surface",
        caption: "Detail, brushed brass base",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-luma-exploded-view.png",
        alt: "Exploded view of a lamp with an opal glass dome, brass shell, light module and base plate apart",
        caption: "Exploded view",
        kind: "detail",
        ratio: "4/3",
        layout: "full",
        shown: false,
      },
    ],
    story: [
      "Luma Light is a concept study for a small table lamp. It is based on a simple silhouette: a brushed brass shell that holds an opal glass diffuser. The shell is open on one side, so the light falls in one direction.",
      "In the main image the lamp stands on a stone shelf beside a dark bowl and a few branches. The diffuser is lit from within, so the glass glows against the brass and throws a soft light onto the stone. Sunlight from the side lays long shadows across the wall.",
      "Two close-ups show the materials: the opal glass where it meets the brass shell, and the brushed brass base on the stone surface. Both are about the contrast between a matt, glowing surface and a metal one that catches the light.",
    ],
    usedFor: ["Web shop", "Campaign"],
  },
  {
    slug: "nova-pack",
    title: "Nova Pack",
    shortDescription:
      "A skincare packaging concept: a frosted glass dropper bottle, a jar and a carton, shown for web shop, campaign and social use.",
    thumbnailUrl: "/project-nova-hero.png",
    meta: {
      category: "Packaging visualisation",
      tools: "Blender, Adobe Illustrator, Arnold",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Packaging",
    order: 7,
    onHome: true,
    hero: {
      src: "/project-nova-hero.png",
      alt: "Frosted glass dropper bottle, cream jar with a brass lid and a white carton in dappled light with water reflections",
      caption: "Nova Pack: bottle, jar and carton in dappled light",
      kind: "hero",
      ratio: "4/3",
      layout: "full",
      shown: true,
    },
    gallery: [
      {
        src: "/project-nova-lineup.png",
        alt: "Dropper bottle, cream jar and carton standing side by side on a plain light background",
        caption: "Line-up of bottle, jar and carton",
        kind: "lineup",
        ratio: "4/3",
        layout: "full",
        shown: true,
      },
      {
        src: "/project-nova-label-mockup.png",
        alt: "Frosted dropper bottle with a blank arched label, standing in front of its carton",
        caption: "Label mock-up on the dropper bottle",
        kind: "detail",
        ratio: "3/4",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-nova-cap-detail.png",
        alt: "Close-up of a brushed brass cap on a frosted glass bottle, against rippling light",
        caption: "Detail, brushed brass cap and frosted glass",
        kind: "detail",
        ratio: "3/4",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-nova-ecommerce.png",
        alt: "Dropper bottle and cream jar with brass caps on a plain white background",
        caption: "Packshot on white",
        kind: "packshot",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-nova-social-square.png",
        alt: "Dropper bottle and cream jar standing in shallow water beside a rock, with rippling light behind them",
        caption: "Square crop for social",
        kind: "social",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-nova-lifestyle.png",
        alt: "Dropper bottle and cream jar on a stone bathroom counter next to a basin and folded towels",
        caption: "Bathroom scene",
        kind: "scene",
        ratio: "4/3",
        layout: "full",
        shown: true,
      },
      {
        src: "/project-nova-360-still.png",
        alt: "Dropper bottle and cream jar on a round bronze plinth in a dark setting",
        caption: "Bottle and jar on a dark plinth",
        kind: "scene",
        ratio: "16/9",
        layout: "full",
        shown: false,
      },
    ],
    story: [
      "Nova Pack is a concept study for skincare packaging: a frosted glass dropper bottle, a cream jar and a carton, all with brushed brass details. The labels are blank, so the attention goes to shape, material and light.",
      "The set shows the range in several kinds of image. The main image places it on stone in dappled light with water reflections. A line-up and a packshot on white show the products plainly, the way a product page would. A bathroom scene shows them on a stone counter next to a basin.",
      "Two close-ups show the blank label on the dropper bottle and a brushed brass cap against frosted glass. A square image with water and rock is framed for social feeds.",
    ],
    usedFor: ["Web shop", "Campaign", "Social"],
  },
  {
    slug: "linea-kitchen",
    title: "Linea Kitchen",
    shortDescription:
      "A kitchen concept in travertine and warm oak, with brushed metal fixtures and soft daylight.",
    thumbnailUrl: "/project-linea-kitchen-v2.png",
    meta: {
      category: "Interior visualisation",
      tools: "Blender, Fusion 360, Corona Render",
      role: ROLE,
      year: 2026,
      status: STATUS,
    },
    industry: "Kitchens & interiors",
    order: 8,
    onHome: false,
    hero: {
      src: "/project-linea-kitchen-v2.png",
      alt: "Kitchen with a travertine island, warm oak cabinets, two wooden stools and brass pendant lights in soft daylight",
      caption: "Linea Kitchen, travertine island and oak cabinets",
      kind: "hero",
      ratio: "16/9",
      layout: "full",
      shown: true,
    },
    gallery: [
      {
        src: "/project-linea-travertine-detail.png",
        alt: "Close-up of the corner of the travertine island, with oak cabinet fronts behind it",
        caption: "Detail, corner of the travertine island",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-linea-oak-fixture-detail.png",
        alt: "Close-up of a knurled metal handle on an oak drawer front under a travertine worktop",
        caption: "Detail, oak drawer front and knurled metal handle",
        kind: "detail",
        ratio: "1/1",
        layout: "half",
        shown: true,
      },
      {
        src: "/project-linea-elevation.png",
        alt: "Front elevation of a kitchen with oak wall units and a ribbed island on a plain background",
        caption: "Elevation",
        kind: "packshot",
        ratio: "4/3",
        layout: "full",
        shown: false,
      },
    ],
    story: [
      "Linea Kitchen is a concept study for a compact kitchen. It explores how travertine, warm oak and brushed metal can make a working space feel calm and carefully made.",
      "The main image shows the whole room: a travertine island with a sink and a hob, oak cabinets from floor to ceiling, a lit niche along the back wall and two wooden stools. Brass pendant lights hang above the island, and daylight comes in through tall windows on the left. The palette stays within a few warm, pale tones.",
      "Two close-ups stay with the materials. One shows the corner of the island, where the pores and veins of the stone are visible. The other shows an oak drawer front with a knurled metal handle under the stone worktop.",
    ],
    usedFor: ["Campaign"],
  },
];

export const projects: Project[] = studies.map((study) => ({ ...study, label: CONCEPT_LABEL }));

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function projectsInOrder(): Project[] {
  return [...projects].sort((a, b) => a.order - b.order);
}

export function homeProjects(): Project[] {
  return projectsInOrder().filter((project) => project.onHome);
}

export function shownGallery(project: Project): ProjectImage[] {
  return project.gallery.filter((image) => image.shown);
}

/** Neighbours in work-page order; wraps around at both ends. */
export function adjacentProjects(slug: string): { previous: Project; next: Project } {
  const ordered = projectsInOrder();
  const index = Math.max(
    0,
    ordered.findIndex((project) => project.slug === slug),
  );
  return {
    previous: ordered[(index - 1 + ordered.length) % ordered.length],
    next: ordered[(index + 1) % ordered.length],
  };
}

/** meta.tools, but only once the owner has confirmed the tool lists. */
export function projectTools(project: Project): string | null {
  if (!studio.toolsConfirmed) return null;
  const tools = project.meta.tools.trim();
  return tools ? tools : null;
}
