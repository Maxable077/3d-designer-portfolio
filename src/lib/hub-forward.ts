import { createHmac, randomUUID } from "node:crypto";
import type { EnquiryPayload } from "@/lib/enquiry";

export type HubDelivery = "sent" | "failed" | "not-configured";

/**
 * Sends an enquiry, signed with the shared secret, to the Populique Hub
 * (hub.populique.com, POST /api/ingest/aanvraag). Never throws: the mail route
 * stays in charge. Call it inside after(), so the visitor never waits for it.
 * Without HUB_INGEST_URL and HUB_INGEST_SECRET it does nothing.
 */
export async function forwardToHub(
  data: EnquiryPayload,
  details: { flags: string[]; delivery: HubDelivery; form: "contact" | "brief" },
): Promise<void> {
  const url = process.env.HUB_INGEST_URL?.trim();
  const secret = process.env.HUB_INGEST_SECRET?.trim();
  if (!url || !secret) return;

  // The honeypot and the start time stay here: the flags already say what they showed.
  const enquiry: Omit<EnquiryPayload, "website" | "startedAt"> = {
    name: data.name,
    email: data.email,
    message: data.message,
    needs: data.needs,
    filesLink: data.filesLink,
    heardFrom: data.heardFrom,
    company: data.company,
    deadline: data.deadline,
    budget: data.budget,
    study: data.study,
    packageId: data.packageId,
    briefSummary: data.briefSummary,
    source: data.source,
    pageUrl: data.pageUrl,
    referrer: data.referrer,
  };
  const body = JSON.stringify({
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
    form: details.form,
    delivery: details.delivery,
    flags: details.flags,
    enquiry,
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = `sha256=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;

  // Two attempts; the Hub stores a repeat with the same id only once.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Hub-Timestamp": String(timestamp),
          "X-Hub-Signature": signature,
        },
        body,
        signal: AbortSignal.timeout(8000),
      });
      // A 4xx will not get better with a retry; the Hub keeps signed content it rejects.
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        if (!response.ok) console.error(`enquiry: hub refused (${response.status})`);
        return;
      }
    } catch {
      // Network error or time-out: try once more.
    }
  }
  console.error("enquiry: hub forward failed");
}
