export const ESTIMATE_STORAGE_KEY = "populique-estimate";

export type EstimateScope = {
  source: "pricing";
  productComplexity: string | null;
  startingPoint: string | null;
  /** Service ids chosen under "Which images do you need?". */
  assets: string[];
  scale: string | null;
  /** True when "Not sure yet" was chosen for the images question. */
  assetsOpen: boolean;
};

/** What the brief builder keeps for the visit: the answers plus the unsent contact step. */
export type BriefDraft = EstimateScope & {
  step: number;
  name: string;
  email: string;
  message: string;
  startedAt: number | null;
};

export type BriefOption = { value: string; label: string };

export const BRIEF_STEP_COUNT = 5;
export const NEEDS_UNSURE = "unsure";

export const BRIEF_QUESTIONS = {
  product: "How complex is the product?",
  start: "What can you send us?",
  needs: "Which images do you need?",
  scale: "How many products?",
  contact: "Where can we send the quote?",
} as const;

export const PRODUCT_OPTIONS: BriefOption[] = [
  { value: "simple", label: "Simple shape" },
  { value: "medium", label: "Several parts" },
  { value: "complex", label: "Complex or technical" },
  { value: "unsure", label: "Not sure yet" },
];

export const START_OPTIONS: BriefOption[] = [
  { value: "cad", label: "CAD or 3D file" },
  { value: "references", label: "Photos or references" },
  { value: "concept", label: "Only an idea or sketch" },
  { value: "unsure", label: "Not sure yet" },
];

export const SCALE_OPTIONS: BriefOption[] = [
  { value: "single", label: "One product" },
  { value: "small", label: "2 to 5 products" },
  { value: "collection", label: "A full collection" },
  { value: "unsure", label: "Not sure yet" },
];

// Fallback names for the summary when the caller does not pass the labels from src/data/services.ts.
const needLabels: Record<string, string> = {
  packshots: "Packshots",
  lifestyle: "Lifestyle scenes",
  details: "Detail images",
  films: "Product films",
  model: "3D model",
};

const NOT_ANSWERED = "Not answered";

export function optionLabel(options: BriefOption[], value: string | null): string | null {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? null;
}

export function needsLabel(scope: EstimateScope, labels: Record<string, string> = needLabels): string | null {
  if (scope.assetsOpen) return "Not sure yet";
  if (scope.assets.length === 0) return null;
  return scope.assets.map((id) => labels[id] ?? needLabels[id] ?? id).join(", ");
}

export function emptyBriefDraft(): BriefDraft {
  return {
    source: "pricing",
    productComplexity: null,
    startingPoint: null,
    assets: [],
    scale: null,
    assetsOpen: false,
    step: 1,
    name: "",
    email: "",
    message: "",
    startedAt: null,
  };
}

/** Plain-text summary of the answers, sent as `briefSummary` with the enquiry. */
export function formatEstimateMessage(scope: EstimateScope, labels?: Record<string, string>) {
  return [
    "Brief from populique.com",
    "",
    `Product: ${optionLabel(PRODUCT_OPTIONS, scope.productComplexity) ?? NOT_ANSWERED}`,
    `Can send: ${optionLabel(START_OPTIONS, scope.startingPoint) ?? NOT_ANSWERED}`,
    `Images: ${needsLabel(scope, labels) ?? NOT_ANSWERED}`,
    `Products: ${optionLabel(SCALE_OPTIONS, scope.scale) ?? NOT_ANSWERED}`,
  ].join("\n");
}

function writeStorage(value: unknown) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(ESTIMATE_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full; the builder then simply does not remember the answers.
  }
}

function readStorage(): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ESTIMATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    return record.source === "pricing" ? record : null;
  } catch {
    return null;
  }
}

function knownValue(options: BriefOption[], value: unknown): string | null {
  return typeof value === "string" && options.some((option) => option.value === value) ? value : null;
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function toScope(record: Record<string, unknown>): EstimateScope {
  const assets = Array.isArray(record.assets)
    ? record.assets.filter((id): id is string => typeof id === "string" && id !== NEEDS_UNSURE).slice(0, 12)
    : [];
  const assetsOpen = record.assetsOpen === true;
  return {
    source: "pricing",
    productComplexity: knownValue(PRODUCT_OPTIONS, record.productComplexity),
    startingPoint: knownValue(START_OPTIONS, record.startingPoint),
    assets: assetsOpen ? [] : assets,
    scale: knownValue(SCALE_OPTIONS, record.scale),
    assetsOpen,
  };
}

export function saveBriefDraft(draft: BriefDraft) {
  writeStorage(draft);
}

export function readBriefDraft(): BriefDraft | null {
  const record = readStorage();
  if (!record) return null;
  const step = typeof record.step === "number" ? Math.round(record.step) : 1;
  return {
    ...toScope(record),
    step: Math.min(BRIEF_STEP_COUNT, Math.max(1, step)),
    name: text(record.name, 120),
    email: text(record.email, 254),
    message: text(record.message, 5000),
    startedAt: typeof record.startedAt === "number" ? record.startedAt : null,
  };
}

export function clearEstimateScope() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(ESTIMATE_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
