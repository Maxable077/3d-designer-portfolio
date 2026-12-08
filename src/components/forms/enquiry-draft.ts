import { useSyncExternalStore } from "react";
import {
  ENQUIRY_LIMITS,
  isEnquiryNeed,
  type EnquiryNeed,
  type EnquiryPayload,
} from "@/lib/enquiry";

/**
 * What the visitor has typed so far. It lives outside React so it survives a
 * client-side page change, and it is mirrored to sessionStorage so a reload or
 * a failed send loses nothing.
 */
export type EnquiryDraft = Pick<
  EnquiryPayload,
  | "name"
  | "email"
  | "message"
  | "needs"
  | "filesLink"
  | "heardFrom"
  | "company"
  | "deadline"
  | "budget"
  | "startedAt"
>;

export const ENQUIRY_DRAFT_KEY = "populique-enquiry-draft";

const EMPTY_DRAFT: EnquiryDraft = {
  name: "",
  email: "",
  message: "",
  needs: [],
  filesLink: "",
  heardFrom: "",
  company: "",
  deadline: "",
  budget: "",
  startedAt: 0,
};

const listeners = new Set<() => void>();
let current: EnquiryDraft | null = null;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function readStored(): EnquiryDraft {
  try {
    const raw = window.sessionStorage.getItem(ENQUIRY_DRAFT_KEY);
    if (!raw) return EMPTY_DRAFT;
    const stored: unknown = JSON.parse(raw);
    if (typeof stored !== "object" || stored === null) return EMPTY_DRAFT;
    const draft = stored as Record<string, unknown>;
    const needs: EnquiryNeed[] = Array.isArray(draft.needs) ? draft.needs.filter(isEnquiryNeed) : [];
    return {
      name: text(draft.name, ENQUIRY_LIMITS.name),
      email: text(draft.email, ENQUIRY_LIMITS.email),
      message: text(draft.message, ENQUIRY_LIMITS.message),
      needs,
      filesLink: text(draft.filesLink, ENQUIRY_LIMITS.link),
      heardFrom: text(draft.heardFrom, ENQUIRY_LIMITS.short),
      company: text(draft.company, ENQUIRY_LIMITS.short),
      deadline: text(draft.deadline, ENQUIRY_LIMITS.short),
      budget: text(draft.budget, ENQUIRY_LIMITS.short),
      startedAt: typeof draft.startedAt === "number" && draft.startedAt > 0 ? draft.startedAt : 0,
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

function getSnapshot(): EnquiryDraft {
  if (current === null) current = readStored();
  return current;
}

function getServerSnapshot(): EnquiryDraft {
  return EMPTY_DRAFT;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function commit(next: EnquiryDraft) {
  current = next;
  try {
    if (next === EMPTY_DRAFT) window.sessionStorage.removeItem(ENQUIRY_DRAFT_KEY);
    else window.sessionStorage.setItem(ENQUIRY_DRAFT_KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked (e.g. private mode): the draft still holds for this page view.
  }
  listeners.forEach((listener) => listener());
}

/** The current draft, for event handlers. Components read it with `useEnquiryDraft`. */
export function getEnquiryDraft(): EnquiryDraft {
  return getSnapshot();
}

export function updateEnquiryDraft(patch: Partial<EnquiryDraft>) {
  commit({ ...getSnapshot(), ...patch });
}

export function clearEnquiryDraft() {
  commit(EMPTY_DRAFT);
}

/**
 * Applies the values from the page address once they are known: needs are
 * added to the ticked ones, and a message only fills an empty field.
 */
export function applyEnquiryPrefill(prefill: Partial<Pick<EnquiryPayload, "needs" | "message">>) {
  const draft = getSnapshot();
  const needs = [...draft.needs];
  for (const need of prefill.needs ?? []) {
    if (!needs.includes(need)) needs.push(need);
  }
  const message = draft.message || prefill.message || "";

  if (needs.length === draft.needs.length && message === draft.message) return;
  commit({ ...draft, needs, message });
}

/** Empty on the server and during hydration, then the stored draft. */
export function useEnquiryDraft(): EnquiryDraft {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
