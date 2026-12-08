import { getCookieChoice } from "@/lib/cookie-consent";

export const GOOGLE_ADS_ID = "AW-18263710626";

type GtagCommand = "consent" | "config" | "event" | "js" | "set";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (command: GtagCommand, ...args: unknown[]) => void;
  }
}

export function updateGoogleAdsConsent(granted: boolean) {
  if (typeof window === "undefined" || !window.gtag) return;

  const status = granted ? "granted" : "denied";

  window.gtag("consent", "update", {
    ad_storage: status,
    ad_user_data: status,
    // The banner asks for measurement only, never for personalised advertising.
    ad_personalization: "denied",
    analytics_storage: status,
  });
}

const GOOGLE_ADS_CONVERSION_LABEL: string | null =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL?.trim() || null;

const CONVERSION_SESSION_KEY = "populique-enquiry-conversion";
let conversionReported = false;

/**
 * Reports one enquiry conversion to Google Ads. Does nothing unless the label
 * is set, the visitor accepted cookies and the Google tag is loaded, and it
 * fires at most once per browser session.
 */
export function reportEnquiryConversion(): void {
  if (typeof window === "undefined" || conversionReported) return;
  if (!GOOGLE_ADS_CONVERSION_LABEL || !window.gtag) return;

  if (getCookieChoice() !== "accepted") return;

  try {
    if (window.sessionStorage.getItem(CONVERSION_SESSION_KEY)) return;
    window.sessionStorage.setItem(CONVERSION_SESSION_KEY, "1");
  } catch {
    // Storage is blocked, so "once per session" cannot be kept: report nothing.
    return;
  }

  conversionReported = true;
  const sendTo = GOOGLE_ADS_CONVERSION_LABEL.includes("/")
    ? GOOGLE_ADS_CONVERSION_LABEL
    : `${GOOGLE_ADS_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`;
  window.gtag("event", "conversion", { send_to: sendTo });
}
