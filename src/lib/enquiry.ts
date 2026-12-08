import type { ServiceId } from "@/data/services";
// The fallback helper imports the text builders below. The cycle is safe: both
// sides only call each other's functions at request time, never while loading.
import { submitEnquiryViaWeb3Forms } from "@/lib/contact-web3forms-client";
import { CONTACT_EMAIL } from "@/lib/site";

export type EnquirySource = "contact" | "case" | "pricing" | "services" | "book-a-call" | "other";
export type EnquiryNeed = ServiceId | "unsure";

export type EnquiryPayload = {
  name: string;
  email: string;
  message: string;
  needs: EnquiryNeed[];
  filesLink: string;
  heardFrom: string;
  company: string;
  deadline: string;
  budget: string;
  study: string;
  packageId: string;
  briefSummary: string;
  source: EnquirySource;
  pageUrl: string;
  referrer: string;
  startedAt: number;
  website: string;
};

export const ENQUIRY_LIMITS = {
  name: 120,
  email: 254,
  message: 5000,
  link: 500,
  short: 200,
  brief: 2000,
} as const;

export type EnquiryField = "name" | "email" | "message" | "filesLink";
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;
export type EnquiryResult =
  | { ok: true }
  | {
      ok: false;
      code: "validation" | "rate-limited" | "delivery" | "network" | "timeout";
      errors?: EnquiryErrors;
    };

export const ENQUIRY_MESSAGES = {
  name: "Enter your name.",
  email: "Enter an email address, like name@company.com.",
  message: "Tell us a little about your product.",
  messageTooLong: "Shorten your message to 5,000 characters or fewer.",
  filesLink: "Enter a full link, starting with https://",
  filesLinkTooLong: "That link is too long. Paste a shorter share link.",
} as const;

// A Record keeps this list complete: adding a ServiceId without listing it here is a type error.
const NEED_FLAGS: Record<EnquiryNeed, true> = {
  packshots: true,
  lifestyle: true,
  details: true,
  films: true,
  model: true,
  unsure: true,
};
export const ENQUIRY_NEEDS = Object.keys(NEED_FLAGS) as EnquiryNeed[];

const SOURCES: EnquirySource[] = ["contact", "case", "pricing", "services", "book-a-call", "other"];
const ENQUIRY_FIELDS: EnquiryField[] = ["name", "email", "message", "filesLink"];
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAILTO_BODY_MAX = 1800;
const DEFAULT_TIMEOUT_MS = 15000;

export function isEnquiryNeed(value: unknown): value is EnquiryNeed {
  return typeof value === "string" && ENQUIRY_NEEDS.includes(value as EnquiryNeed);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Removes control characters. Multi-line text keeps its line breaks and tabs. */
function clean(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  const source = multiline ? value.replace(/\r\n?/g, "\n") : value;
  let out = "";
  for (const char of source) {
    const code = char.codePointAt(0) ?? 0;
    if (code >= 0x20 && code !== 0x7f) {
      out += char;
    } else if (multiline && (code === 0x0a || code === 0x09)) {
      out += char;
    } else if (!multiline) {
      out += " ";
    }
  }
  return out.trim();
}

/** Cuts a string without leaving half of a surrogate pair at the end. */
function cut(value: string, max: number): string {
  if (value.length <= max) return value;
  const part = value.slice(0, max);
  const last = part.charCodeAt(part.length - 1);
  return last >= 0xd800 && last <= 0xdbff ? part.slice(0, -1) : part;
}

function slug(value: unknown): string {
  const text = clean(value).toLowerCase();
  return SLUG_PATTERN.test(text) ? text : "";
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

function uniqueNeeds(values: unknown[]): EnquiryNeed[] {
  const needs: EnquiryNeed[] = [];
  for (const value of values) {
    const need = typeof value === "string" ? value.trim() : value;
    if (isEnquiryNeed(need) && !needs.includes(need)) needs.push(need);
  }
  return needs;
}

/** One field, already trimmed. Returns the message to show, or undefined when the value is fine. */
export function validateEnquiryField(field: EnquiryField, value: string): string | undefined {
  const text = value.trim();
  switch (field) {
    case "name":
      return text ? undefined : ENQUIRY_MESSAGES.name;
    case "email":
      return text.length <= ENQUIRY_LIMITS.email && EMAIL_PATTERN.test(text)
        ? undefined
        : ENQUIRY_MESSAGES.email;
    case "message":
      if (!text) return ENQUIRY_MESSAGES.message;
      return text.length > ENQUIRY_LIMITS.message ? ENQUIRY_MESSAGES.messageTooLong : undefined;
    case "filesLink":
      if (!text) return undefined;
      if (text.length > ENQUIRY_LIMITS.link) return ENQUIRY_MESSAGES.filesLinkTooLong;
      return isHttpUrl(text) ? undefined : ENQUIRY_MESSAGES.filesLink;
  }
}

export function validateEnquiry(
  input: unknown,
): { ok: true; data: EnquiryPayload } | { ok: false; errors: EnquiryErrors } {
  const raw = isRecord(input) ? input : {};

  const name = clean(raw.name);
  const email = clean(raw.email);
  const message = clean(raw.message, true);
  const filesLink = clean(raw.filesLink);
  const briefSummary = cut(clean(raw.briefSummary, true), ENQUIRY_LIMITS.brief);

  const errors: EnquiryErrors = {};
  const check = (field: EnquiryField, value: string) => {
    const error = validateEnquiryField(field, value);
    if (error) errors[field] = error;
  };
  check("name", name);
  check("email", email);
  // The brief builder sends its answers in briefSummary, so its message may stay empty.
  if (message || !briefSummary) check("message", message);
  check("filesLink", filesLink);

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const rawNeeds = Array.isArray(raw.needs)
    ? raw.needs
    : typeof raw.needs === "string"
      ? raw.needs.split(",")
      : [];
  const startedAt = Number(raw.startedAt);
  const source = clean(raw.source) as EnquirySource;

  return {
    ok: true,
    data: {
      name: cut(name, ENQUIRY_LIMITS.name),
      email,
      message,
      needs: uniqueNeeds(rawNeeds),
      filesLink,
      heardFrom: cut(clean(raw.heardFrom), ENQUIRY_LIMITS.short),
      company: cut(clean(raw.company), ENQUIRY_LIMITS.short),
      deadline: cut(clean(raw.deadline), ENQUIRY_LIMITS.short),
      budget: cut(clean(raw.budget), ENQUIRY_LIMITS.short),
      study: slug(raw.study),
      packageId: slug(raw.packageId),
      briefSummary,
      source: SOURCES.includes(source) ? source : "other",
      pageUrl: cut(clean(raw.pageUrl), ENQUIRY_LIMITS.link),
      referrer: cut(clean(raw.referrer), ENQUIRY_LIMITS.link),
      startedAt: Number.isFinite(startedAt) && startedAt > 0 ? startedAt : 0,
      website: cut(clean(raw.website), ENQUIRY_LIMITS.short),
    },
  };
}

/** Reads `need`, `study`, `package` and `message` from a query string. `intent` is ignored. */
export function parseEnquiryPrefill(
  search: string,
): Partial<Pick<EnquiryPayload, "needs" | "study" | "packageId" | "message">> {
  const params = new URLSearchParams(search);
  const prefill: Partial<Pick<EnquiryPayload, "needs" | "study" | "packageId" | "message">> = {};

  const needs = uniqueNeeds((params.get("need") ?? "").split(","));
  if (needs.length > 0) prefill.needs = needs;

  const study = slug(params.get("study"));
  if (study) prefill.study = study;

  const packageId = slug(params.get("package"));
  if (packageId) prefill.packageId = packageId;

  const message = cut(clean(params.get("message"), true), ENQUIRY_LIMITS.message);
  if (message) prefill.message = message;

  return prefill;
}

function readErrors(value: unknown): EnquiryErrors | undefined {
  if (!isRecord(value)) return undefined;
  const errors: EnquiryErrors = {};
  for (const field of ENQUIRY_FIELDS) {
    const message = value[field];
    if (typeof message === "string" && message) errors[field] = message;
  }
  return Object.keys(errors).length > 0 ? errors : undefined;
}

/**
 * Posts the enquiry to /api/contact. Resolves with `ok: true` only when a
 * delivery channel really accepted the message.
 */
export async function submitEnquiry(
  payload: EnquiryPayload,
  options?: { timeoutMs?: number },
): Promise<EnquiryResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  let status = 0;
  let answer: unknown = null;
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    status = response.status;
    answer = await response.json().catch(() => null);
  } catch {
    return { ok: false, code: controller.signal.aborted ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }

  const body = isRecord(answer) ? answer : {};
  if (status >= 200 && status < 300 && body.ok === true) return { ok: true };
  if (status === 429) return { ok: false, code: "rate-limited" };
  if (status === 400) {
    const errors = readErrors(body.errors);
    if (errors) return { ok: false, code: "validation", errors };
  }

  // The site's own mail route could not take the message: try the second channel once.
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
  if (accessKey) {
    const fallback = await submitEnquiryViaWeb3Forms(payload, accessKey);
    if (fallback.ok) return { ok: true };
  }
  return { ok: false, code: "delivery" };
}

function needLabel(need: EnquiryNeed): string {
  return need === "unsure" ? "not sure yet" : need;
}

/** A ready-made mailto: link that carries the text the visitor already typed. */
export function enquiryMailto(payload: Partial<EnquiryPayload>): string {
  const name = payload.name?.trim() ?? "";
  const subject = name ? `Project enquiry from ${name}` : "Project enquiry";

  const lines: string[] = [];
  const message = payload.message?.trim();
  if (message) lines.push(message, "");

  const add = (label: string, value?: string) => {
    const text = value?.trim();
    if (text) lines.push(`${label}: ${text}`);
  };
  add("Name", name);
  add("Company", payload.company);
  add("Needs", payload.needs?.map(needLabel).join(", "));
  add("Link to files", payload.filesLink);
  add("Deadline", payload.deadline);
  add("Budget", payload.budget);
  add("Study", payload.study);
  add("Package", payload.packageId);

  const brief = payload.briefSummary?.trim();
  if (brief) lines.push("", brief);

  // Mail apps and browsers cut off very long mailto links, so the body is capped.
  const body = cut(lines.join("\n").trim(), MAILTO_BODY_MAX).replace(/\n/g, "\r\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* ---- Email text, shared by the mail route and the browser-side fallback ---- */

export type EnquiryRow = { label: string; value: string; multiline?: boolean };

export function enquirySubject(payload: Pick<EnquiryPayload, "name">, flags: string[] = []): string {
  return `${flags.length > 0 ? "[Check] " : ""}New enquiry: ${payload.name}`;
}

export function enquiryRows(payload: EnquiryPayload, flags: string[] = []): EnquiryRow[] {
  const rows: EnquiryRow[] = [];
  const add = (label: string, value: string, multiline = false) => {
    if (value) rows.push(multiline ? { label, value, multiline } : { label, value });
  };

  add("Name", payload.name);
  add("Email", payload.email);
  add("Company", payload.company);
  add("Needs", payload.needs.map(needLabel).join(", "));
  add("Message", payload.message, true);
  add("Link to files", payload.filesLink);
  add("Deadline", payload.deadline);
  add("Budget", payload.budget);
  add("Study", payload.study);
  add("Package", payload.packageId);
  add("Brief", payload.briefSummary, true);
  add("Flags", flags.join(", "));
  add("Source", payload.source);
  add("Page", payload.pageUrl);
  add("Referrer", payload.referrer);
  add("Found us via", payload.heardFrom);

  return rows;
}

export function enquiryTextBody(payload: EnquiryPayload, flags: string[] = []): string {
  const lines: string[] = ["New enquiry from populique.com", ""];
  for (const row of enquiryRows(payload, flags)) {
    if (row.multiline) lines.push("", `${row.label}:`, row.value, "");
    else lines.push(`${row.label}: ${row.value}`);
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
