import { useSyncExternalStore } from "react";

const STORAGE_KEY = "populique-cookie-consent";

export type CookieChoice = "accepted" | "essential";

/**
 * "pending": the visitor has not chosen yet, so the banner is open.
 * "unknown": not readable yet (server render and first hydration pass).
 */
export type CookieConsentState = CookieChoice | "pending" | "unknown";

type ClientState = Exclude<CookieConsentState, "unknown">;

const listeners = new Set<() => void>();
let current: ClientState | null = null;

function readStored(): ClientState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "accepted" || stored === "essential" ? stored : "pending";
  } catch {
    return "pending";
  }
}

function getSnapshot(): CookieConsentState {
  if (current === null) current = readStored();
  return current;
}

function getServerSnapshot(): CookieConsentState {
  return "unknown";
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // Keep several open tabs in step with each other.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    current = readStored();
    listener();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: ClientState) {
  current = next;
  try {
    if (next === "pending") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked (e.g. private mode): the choice still holds for this page view.
  }
  listeners.forEach((listener) => listener());
}

export function saveCookieChoice(choice: CookieChoice) {
  write(choice);
}

/** Clears the stored choice so the banner opens again. */
export function reopenCookieChoice() {
  write("pending");
}

/** The choice for code outside React. Null on the server and while nothing is chosen. */
export function getCookieChoice(): CookieChoice | null {
  if (typeof window === "undefined") return null;
  const state = getSnapshot();
  return state === "accepted" || state === "essential" ? state : null;
}

export function useCookieConsent(): CookieConsentState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
