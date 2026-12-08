import { enquiryRows, enquirySubject, enquiryTextBody, type EnquiryPayload } from "@/lib/enquiry";
import { CONTACT_EMAIL } from "@/lib/site";
import { Resend } from "resend";

const ENQUIRY_SEND_TIMEOUT_MS = 8000;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildEnquiryHtml(payload: EnquiryPayload, flags: string[]) {
  const rows = enquiryRows(payload, flags)
    .map(
      (row) =>
        `<tr><td style="padding: 4px 16px 4px 0; color: #666; vertical-align: top; white-space: nowrap;">${escapeHtml(row.label)}</td><td style="padding: 4px 0; white-space: pre-wrap;">${escapeHtml(row.value)}</td></tr>`
    )
    .join("");

  return `<div style="font-family: ui-sans-serif, system-ui, sans-serif; color: #1c1c1c; line-height: 1.6;"><p style="margin: 0 0 16px;"><strong>New enquiry from populique.com</strong></p><table style="border-collapse: collapse;">${rows}</table></div>`;
}

/**
 * Sends one enquiry through Resend. `ok` is false when Resend is not
 * configured, refuses the mail or does not answer in time; the caller then
 * reports "delivery" so the browser can use the second channel.
 * `configured` is false when there is no Resend key at all: that is a known
 * set-up (the browser's second channel carries every enquiry), not a failure.
 */
export async function sendEnquiryEmail(
  payload: EnquiryPayload,
  meta: { flags: string[] }
): Promise<{ ok: boolean; configured: boolean }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn("enquiry: mail-not-configured");
    return { ok: false, configured: false };
  }

  const to = process.env.CONTACT_TO_EMAIL?.trim() || CONTACT_EMAIL;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Populique <onboarding@resend.dev>";

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const resend = new Resend(apiKey);
    const timeout = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => resolve("timeout"), ENQUIRY_SEND_TIMEOUT_MS);
    });
    const result = await Promise.race([
      resend.emails.send({
        from,
        to: [to],
        replyTo: payload.email,
        subject: enquirySubject(payload, meta.flags),
        text: enquiryTextBody(payload, meta.flags),
        html: buildEnquiryHtml(payload, meta.flags),
        tags: [{ name: "source", value: "enquiry-form" }],
      }),
      timeout,
    ]);

    if (result === "timeout") {
      console.error("enquiry: mail-timeout");
      return { ok: false, configured: true };
    }
    if (result.error) {
      console.error("enquiry: mail-refused", result.error.name);
      return { ok: false, configured: true };
    }
    return { ok: true, configured: true };
  } catch {
    console.error("enquiry: mail-error");
    return { ok: false, configured: true };
  } finally {
    clearTimeout(timer);
  }
}
