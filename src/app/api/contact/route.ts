import { after, NextResponse } from "next/server";
import { sendEnquiryEmail } from "@/lib/contact-mail";
import { sendEnquiryPush } from "@/lib/contact-notify";
import { forwardToHub } from "@/lib/hub-forward";
import {
  ENQUIRY_LIMITS,
  enquiryMailto,
  isEnquiryNeed,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryPayload,
} from "@/lib/enquiry";
import {
  optionLabel,
  PRODUCT_OPTIONS,
  SCALE_OPTIONS,
  START_OPTIONS,
  type BriefOption,
} from "@/lib/estimate-scope";

const MAX_BODY_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const RATE_MAX_TRACKED = 5000;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 3;

const FORM_FIELDS = [
  "name",
  "email",
  "message",
  "filesLink",
  "heardFrom",
  "company",
  "deadline",
  "budget",
  "study",
  "packageId",
  "briefSummary",
  "source",
  "pageUrl",
  "referrer",
  "startedAt",
  "website",
] as const;

// The no-JS brief builder posts option ids; the mail shows the words the visitor saw.
const BRIEF_ANSWERS: Record<string, { label: string; options: BriefOption[] }> = {
  product: { label: "Product", options: PRODUCT_OPTIONS },
  start: { label: "Can send", options: START_OPTIONS },
  scale: { label: "Products", options: SCALE_OPTIONS },
};

type FailureCode = "validation" | "rate-limited" | "delivery";

/** What a failed form post needs to answer the visitor without JavaScript. */
type FormContext = { input: Record<string, unknown>; backHref: string };

// Best effort: the memory is per server instance and is lost on a cold start.
const recentRequests = new Map<string, number[]>();

function isRateLimited(key: string, now: number): boolean {
  const recent = (recentRequests.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  const limited = recent.length >= RATE_MAX_REQUESTS;
  if (!limited) recent.push(now);
  recentRequests.set(key, recent);

  if (recentRequests.size > RATE_MAX_TRACKED) {
    for (const [address, times] of recentRequests) {
      if (times.every((time) => now - time >= RATE_WINDOW_MS)) recentRequests.delete(address);
    }
  }
  return limited;
}

function hostOf(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).host.toLowerCase();
  } catch {
    return null;
  }
}

function requestHosts(request: Request): (string | null | undefined)[] {
  return [
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim().toLowerCase(),
    request.headers.get("host")?.trim().toLowerCase(),
    hostOf(request.url),
  ];
}

/** The page that posts must be served from this site: Origin (or Referer) host equals the request host. */
function isSameOrigin(request: Request): boolean {
  const sender = hostOf(request.headers.get("origin")) ?? hostOf(request.headers.get("referer"));
  return sender !== null && requestHosts(request).includes(sender);
}

/** The page the form was posted from, as a path on this site. Falls back to the contact page. */
function backHrefOf(request: Request): string {
  const referer = request.headers.get("referer");
  const host = hostOf(referer);
  if (!referer || !host || !requestHosts(request).includes(host)) return "/contact";
  const url = new URL(referer);
  return `${url.pathname}${url.search}`;
}

/** A form post without JavaScript: repeated `needs` become a list, `brief_*` answers join the brief. */
function readFormPost(raw: string, request: Request): Record<string, unknown> {
  const params = new URLSearchParams(raw);
  const input: Record<string, unknown> = {};
  for (const field of FORM_FIELDS) input[field] = params.get(field) ?? "";

  input.needs = params.getAll("needs");

  const brief: string[] = typeof input.briefSummary === "string" && input.briefSummary ? [input.briefSummary] : [];
  for (const [key, value] of params) {
    const answer = value.trim();
    if (!key.startsWith("brief_") || !answer) continue;
    const name = key.slice("brief_".length);
    const known = BRIEF_ANSWERS[name];
    brief.push(known ? `${known.label}: ${optionLabel(known.options, answer) ?? answer}` : `${name}: ${answer}`);
  }
  input.briefSummary = brief.join("\n");

  if (!input.pageUrl) input.pageUrl = request.headers.get("referer") ?? "";
  return input;
}

function findFlags(data: EnquiryPayload, isJson: boolean, now: number): string[] {
  const flags: string[] = [];
  if (data.website) flags.push("honeypot filled");
  if (data.startedAt) {
    // A wide gap the other way is a wrong clock on the visitor's device, not a fast robot.
    if (Math.abs(now - data.startedAt) < MIN_FILL_MS) flags.push("sent within 3 seconds");
  } else if (isJson) {
    flags.push("no start time");
  }
  const links = data.message.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > MAX_LINKS) flags.push("more than three links");
  return flags;
}

function seeOther(location: string): Response {
  // A relative Location keeps the visitor on the host they came from, whatever proxy sits in front.
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store" } });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function textOf(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const FAILURE_LINES: Record<FailureCode, string> = {
  validation: "Please go back and check the form.",
  "rate-limited": "Too many attempts. Please wait a few minutes, or email us.",
  delivery:
    "That didn't go through. Your message is safe: try again, or send it from your own mail app.",
};

/**
 * The answer to a failed form post. Without JavaScript the form cannot show its own
 * failure panel, so the visitor gets a small page of its own: what went wrong, the
 * text they typed, a ready-made email and the way back. It uses no site assets.
 */
function failurePage(status: number, code: FailureCode, context: FormContext, errors?: EnquiryErrors): Response {
  const { input, backHref } = context;
  const message = textOf(input.message, ENQUIRY_LIMITS.message);
  const mailto = enquiryMailto({
    name: textOf(input.name, ENQUIRY_LIMITS.name),
    message,
    company: textOf(input.company, ENQUIRY_LIMITS.short),
    needs: Array.isArray(input.needs) ? input.needs.filter(isEnquiryNeed) : [],
    filesLink: textOf(input.filesLink, ENQUIRY_LIMITS.link),
    deadline: textOf(input.deadline, ENQUIRY_LIMITS.short),
    budget: textOf(input.budget, ENQUIRY_LIMITS.short),
    briefSummary: textOf(input.briefSummary, ENQUIRY_LIMITS.brief),
  });

  const problems = Object.values(errors ?? {}).filter((problem): problem is string => Boolean(problem));
  const problemList =
    problems.length > 0 ? `<ul>${problems.map((problem) => `<li>${escapeHtml(problem)}</li>`).join("")}</ul>` : "";
  const echo = message ? `<h2>Your message</h2><pre>${escapeHtml(message)}</pre>` : "";

  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Message not sent — Populique</title>
<style>
body{margin:0;background:#FAF9F6;color:#1C1C1C;font:400 1rem/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:40rem;margin:0 auto;padding:4rem 1.5rem}
h1{font-size:1.75rem;line-height:1.2;font-weight:500;margin:0 0 1rem}
h2{font-size:1rem;font-weight:500;margin:2rem 0 .5rem}
p,ul{margin:0 0 1rem}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0;padding:1rem;border:1px solid #1C1C1C;border-radius:.5rem}
nav{display:flex;flex-wrap:wrap;gap:.5rem 1.5rem;margin-top:2rem}
a{color:inherit;display:inline-flex;align-items:center;min-height:2.75rem}
</style>
</head>
<body>
<main>
<h1>Your message was not sent</h1>
<p>${escapeHtml(FAILURE_LINES[code])}</p>
${problemList}
${echo}
<nav aria-label="What you can do">
<a href="${escapeHtml(mailto)}">Open in my mail app</a>
<a href="${escapeHtml(backHref)}">Go back</a>
</nav>
</main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

/** JSON for the script that posts with fetch; a page for a browser that posted the form itself. */
function fail(form: FormContext | null, status: number, code: FailureCode, errors?: EnquiryErrors): Response {
  if (form) return failurePage(status, code, form, errors);
  return NextResponse.json(
    errors ? { ok: false, code, errors } : { ok: false, code },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  const isJson = contentType.startsWith("application/json");
  const isForm = contentType.startsWith("application/x-www-form-urlencoded");

  if (!isJson && !isForm) {
    return NextResponse.json({ ok: false, code: "validation" }, { status: 415 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  }

  // Filled in as soon as the form body is read, so every later failure can echo the text.
  const form: FormContext | null = isJson ? null : { input: {}, backHref: backHrefOf(request) };

  try {
    if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
      return fail(form, 413, "validation");
    }
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return fail(form, 413, "validation");
    }

    let input: unknown;
    if (form) {
      form.input = readFormPost(raw, request);
      input = form.input;
    }

    const now = Date.now();
    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(address, now)) {
      console.error("enquiry: rate-limited");
      return fail(form, 429, "rate-limited");
    }

    if (!form) {
      try {
        input = JSON.parse(raw);
      } catch {
        return fail(form, 400, "validation");
      }
    }

    // The brief answers are already folded into briefSummary here, so a brief
    // without a message passes (the message is only required without a brief).
    const checked = validateEnquiry(input);
    if (!checked.ok) return fail(form, 400, "validation", checked.errors);

    // Suspicious enquiries are marked, never dropped: a real person behind a
    // tripped check still reaches the inbox.
    const flags = findFlags(checked.data, isJson, now);
    const delivered = await sendEnquiryEmail(checked.data, { flags });

    // Every enquiry also goes to the Hub, after the answer and whatever the mail did:
    // a failed mail lands there under "Mislukte verzendingen" instead of being lost.
    const hubForm = checked.data.briefSummary.trim() ? "brief" : "contact";
    const hubDelivery = delivered.ok ? "sent" : delivered.configured ? "failed" : "not-configured";
    after(() => forwardToHub(checked.data, { flags, delivery: hubDelivery, form: hubForm }));

    // The push goes out after the answer, so it never slows the visitor down.
    // Without a Resend key the browser's second channel carries the enquiry, so
    // the owner hears that one is on its way instead of a false "delivery failed".
    // A form posted without JavaScript has no second channel: that one did fail.
    const firstName = checked.data.name.split(/\s+/)[0];
    const viaSecondChannel =
      !delivered.configured &&
      !form &&
      Boolean(process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim());
    const pushKind = delivered.ok || viaSecondChannel ? "received" : "delivery-failed";
    after(() => sendEnquiryPush(pushKind, pushKind === "received" ? firstName : undefined));

    if (!delivered.ok) {
      if (delivered.configured) console.error("enquiry: delivery");
      // 502 tells the browser to try its second channel (Web3Forms).
      return fail(form, 502, "delivery");
    }

    return form
      ? seeOther("/thank-you")
      : NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("enquiry: unexpected");
    after(() => sendEnquiryPush("delivery-failed"));
    return fail(form, 502, "delivery");
  }
}
