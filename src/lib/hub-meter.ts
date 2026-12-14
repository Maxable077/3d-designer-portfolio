// Visitor signals for the Populique Hub (hub.populique.com, POST /api/ingest/meten).
// No cookies and no storage on the device: the Hub recognises a visitor for one day
// with a hash under a key that changes every day, and never stores an IP address.
// Without NEXT_PUBLIC_HUB_METEN_URL nothing is sent.

const METEN_URL = process.env.NEXT_PUBLIC_HUB_METEN_URL?.trim();

export type HubSignal = "pageview" | "ping" | "scroll" | "cta" | "form_start" | "brief_step" | "form_submit";

/** Sends one signal. Safe to call anywhere in the browser; never throws. */
export function hubSignal(t: HubSignal, extra: { v?: number; r?: string } = {}): void {
  if (!METEN_URL || typeof window === "undefined" || navigator.webdriver) return;
  try {
    const body = JSON.stringify({ t, p: location.pathname + location.search, ...extra });
    // text/plain needs no preflight request.
    const sent = navigator.sendBeacon?.(METEN_URL, new Blob([body], { type: "text/plain" }));
    if (!sent) {
      fetch(METEN_URL, {
        method: "POST",
        body,
        keepalive: true,
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
      }).catch(() => {});
    }
  } catch {
    // Measuring must never break the page.
  }
}
