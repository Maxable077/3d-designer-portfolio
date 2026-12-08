import { enquirySubject, enquiryTextBody, type EnquiryPayload } from "@/lib/enquiry";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const FALLBACK_TIMEOUT_MS = 12000;

/**
 * Second delivery channel, called from the browser when the site's own mail
 * route answers "delivery". Never throws: `ok` is true only when Web3Forms
 * confirmed the message.
 */
export async function submitEnquiryViaWeb3Forms(
  payload: EnquiryPayload,
  accessKey: string
): Promise<{ ok: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FALLBACK_TIMEOUT_MS);
  // A filled honeypot marks the mail for a second look; the enquiry is still delivered.
  const flags = payload.website ? ["honeypot filled"] : [];

  try {
    const response = await fetch(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: enquirySubject(payload, flags),
        from_name: payload.name,
        email: payload.email,
        replyto: payload.email,
        message: enquiryTextBody(payload, flags),
        botcheck: false,
      }),
      signal: controller.signal,
    });
    const data = (await response.json()) as { success?: boolean };
    return { ok: response.ok && data.success === true };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
