const PUSH_TIMEOUT_MS = 4000;
const FIRST_NAME_MAX = 40;

function firstNameOnly(name?: string): string {
  return (name ?? "").trim().split(/\s+/)[0]?.slice(0, FIRST_NAME_MAX) ?? "";
}

/**
 * Pushes a short alert to the owner's phone through ntfy. The push carries no
 * email address, company or message text: at most a first name. It never
 * throws, so a failing push cannot fail an enquiry.
 */
export async function sendEnquiryPush(
  kind: "received" | "delivery-failed",
  firstName?: string
): Promise<void> {
  const topic = process.env.NTFY_TOPIC?.trim();
  if (!topic) return;

  const server = (process.env.NTFY_SERVER?.trim() || "https://ntfy.sh").replace(/\/+$/, "");
  const body =
    kind === "received"
      ? {
          topic,
          title: "New enquiry",
          message: firstNameOnly(firstName) || "New enquiry",
          tags: ["incoming_envelope"],
          priority: 4,
        }
      : {
          topic,
          title: "Enquiry delivery failed",
          message: "An enquiry could not be emailed. Check the mail service.",
          tags: ["warning"],
          priority: 5,
        };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PUSH_TIMEOUT_MS);
  try {
    // Published as JSON to the server root (not as headers on the topic URL),
    // so names in any alphabet arrive intact.
    const response = await fetch(`${server}/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) console.error("enquiry: push-refused", response.status);
  } catch {
    console.error("enquiry: push-failed");
  } finally {
    clearTimeout(timer);
  }
}
