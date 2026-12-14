"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import { ChoiceChips } from "@/components/forms/ChoiceChips";
import { ErrorSummary } from "@/components/forms/ErrorSummary";
import { Field } from "@/components/forms/Field";
import { TextArea } from "@/components/forms/TextArea";
import { TextInput } from "@/components/forms/TextInput";
import {
  applyEnquiryPrefill,
  clearEnquiryDraft,
  getEnquiryDraft,
  updateEnquiryDraft,
  useEnquiryDraft,
  type EnquiryDraft,
} from "@/components/forms/enquiry-draft";
import { Disclosure } from "@/components/motion/Disclosure";
import { Button } from "@/components/ui/Button";
import { TextButton, TextLink } from "@/components/ui/TextLink";
import {
  ENQUIRY_LIMITS,
  enquiryMailto,
  isEnquiryNeed,
  parseEnquiryPrefill,
  submitEnquiry,
  validateEnquiry,
  validateEnquiryField,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryNeed,
  type EnquiryPayload,
  type EnquirySource,
} from "@/lib/enquiry";
import { reportEnquiryConversion } from "@/lib/google-ads";
import { hubSignal } from "@/lib/hub-meter";
import { cn } from "@/lib/utils";

export type EnquiryFormClientProps = {
  source: EnquirySource;
  variant: "short" | "long";
  study?: string;
  submitLabel: string;
  className?: string;
  needOptions: { value: EnquiryNeed; label: string }[];
  studies: { slug: string; title: string }[];
  showReplyTime: boolean;
};

type TextKey = Exclude<keyof EnquiryDraft, "needs" | "startedAt">;
type FailureCode = "rate-limited" | "delivery" | "network" | "timeout";

const FIELD_IDS: Record<EnquiryField, string> = {
  name: "enquiry-name",
  email: "enquiry-email",
  message: "enquiry-message",
  filesLink: "enquiry-files",
};

const EARLY_TEXT_KEYS: TextKey[] = [
  "name",
  "email",
  "message",
  "filesLink",
  "heardFrom",
  "company",
  "deadline",
  "budget",
];

const OPTIONAL_MARK = <span className="font-normal text-fg-muted"> (optional)</span>;

// The query string is read as an external value instead of with
// useSearchParams, which would take the form out of the static HTML.
function subscribeToLocation(listener: () => void) {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
}
function getSearch() {
  return window.location.search;
}
function getServerSearch() {
  return "";
}

export function EnquiryFormClient({
  source,
  variant,
  study,
  submitLabel,
  className,
  needOptions,
  studies,
  showReplyTime,
}: EnquiryFormClientProps) {
  const router = useRouter();
  const draft = useEnquiryDraft();
  const search = useSyncExternalStore(subscribeToLocation, getSearch, getServerSearch);
  const prefill = parseEnquiryPrefill(search);

  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [summary, setSummary] = useState<{ fields: EnquiryField[]; token: number } | null>(null);
  // Set only by a failed send from this page. A failed post without JavaScript is
  // answered by the route itself with a page of its own.
  const [shownFailure, setFailure] = useState<FailureCode | null>(null);
  const [sending, setSending] = useState(false);
  const [removedStudy, setRemovedStudy] = useState<string | null>(null);
  const sendingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Text typed and boxes ticked before the page became interactive exist in the DOM only.
  // They are copied into the draft here, before the first re-render would write the empty
  // draft back into the fields. After a client-side page change the DOM equals the draft.
  useEffect(() => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const stored = getEnquiryDraft();
    const patch: Partial<EnquiryDraft> = {};
    for (const key of EARLY_TEXT_KEYS) {
      const value = data.get(key);
      if (typeof value === "string" && value && !stored[key]) patch[key] = value;
    }
    if (stored.needs.length === 0) {
      const needs = data.getAll("needs").filter(isEnquiryNeed);
      if (needs.length > 0) patch.needs = needs;
    }
    if (Object.keys(patch).length > 0) updateEnquiryDraft(patch);
  }, []);

  useEffect(() => {
    applyEnquiryPrefill(parseEnquiryPrefill(search));
  }, [search]);

  const studySlug = [study, prefill.study].find((slug) => slug && slug !== removedStudy) ?? "";
  const activeStudy = studies.find((item) => item.slug === studySlug);

  const summaryErrors: EnquiryErrors = {};
  for (const field of summary?.fields ?? []) {
    const message = errors[field];
    if (message) summaryErrors[field] = message;
  }

  function setFieldError(field: EnquiryField, message: string | undefined) {
    setErrors((previous) => {
      if (previous[field] === message) return previous;
      const next = { ...previous };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function setText(key: TextKey, value: string) {
    updateEnquiryDraft({ [key]: value });
  }

  /** A validated field: its error clears as soon as the value is right again. */
  function setChecked(field: EnquiryField, value: string) {
    setText(field, value);
    if (errors[field]) setFieldError(field, validateEnquiryField(field, value));
  }

  function handleBlur(field: EnquiryField, value: string) {
    // An empty field that was never filled in is reported on submit, not on the way past it.
    if (!value.trim() && !errors[field]) return;
    setFieldError(field, validateEnquiryField(field, value));
  }

  function markStarted() {
    if (getEnquiryDraft().startedAt) return;
    updateEnquiryDraft({ startedAt: Date.now() });
    track("enquiry_start", { source });
    hubSignal("form_start");
  }

  function showErrors(next: EnquiryErrors) {
    setErrors(next);
    setSummary((previous) => ({
      fields: Object.keys(next) as EnquiryField[],
      token: (previous?.token ?? 0) + 1,
    }));
  }

  function currentPayload(honeypot: string): EnquiryPayload {
    const current = getEnquiryDraft();
    const long = variant === "long";
    return {
      name: current.name,
      email: current.email,
      message: current.message,
      needs: current.needs,
      filesLink: current.filesLink,
      heardFrom: current.heardFrom,
      company: long ? current.company : "",
      deadline: long ? current.deadline : "",
      budget: long ? current.budget : "",
      study: activeStudy?.slug ?? "",
      packageId: prefill.packageId ?? "",
      briefSummary: "",
      source,
      pageUrl: window.location.href,
      referrer: document.referrer,
      startedAt: current.startedAt,
      website: honeypot,
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;

    const honeypot = new FormData(event.currentTarget).get("website");
    const checked = validateEnquiry(currentPayload(typeof honeypot === "string" ? honeypot : ""));

    if (!checked.ok) {
      showErrors(checked.errors);
      track("enquiry_error", { source, code: "validation" });
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setFailure(null);
    setErrors({});
    setSummary(null);

    const result = await submitEnquiry(checked.data);

    if (result.ok) {
      reportEnquiryConversion();
      track("enquiry_submit", { source });
      hubSignal("form_submit");
      clearEnquiryDraft();
      // The button stays busy until the thank-you page has replaced this one.
      router.push("/thank-you");
      return;
    }

    sendingRef.current = false;
    setSending(false);
    track("enquiry_error", { source, code: result.code });
    if (result.code === "validation") {
      if (result.errors) showErrors(result.errors);
      else setFailure("delivery");
    } else {
      setFailure(result.code);
    }
  }

  return (
    <div data-hide-action-bar className={cn("flex flex-col gap-6", className)}>
      {activeStudy ? (
        <p className="flex flex-wrap items-center gap-x-3 type-small text-fg-muted">
          <span>About: {activeStudy.title} study</span>
          <TextButton type="button" onClick={() => setRemovedStudy(activeStudy.slug)}>
            Remove
          </TextButton>
        </p>
      ) : null}

      <form
        ref={formRef}
        method="post"
        action="/api/contact"
        noValidate
        onSubmit={handleSubmit}
        onFocusCapture={markStarted}
        className="flex flex-col gap-6"
      >
        <ErrorSummary errors={summaryErrors} fieldIds={FIELD_IDS} focusToken={summary?.token} />

        <input type="hidden" name="source" value={source} />
        <input type="hidden" name="study" value={activeStudy?.slug ?? ""} />
        <input type="hidden" name="packageId" value={prefill.packageId ?? ""} />

        {/* Honeypot: people never see or reach it. A filled value only marks the mail for a second look. */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="enquiry-website">Website</label>
          <input
            id="enquiry-website"
            type="text"
            name="website"
            defaultValue=""
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Name" htmlFor={FIELD_IDS.name} error={errors.name}>
            <TextInput
              name="name"
              autoComplete="name"
              required
              maxLength={ENQUIRY_LIMITS.name}
              value={draft.name}
              onChange={(event) => setChecked("name", event.target.value)}
              onBlur={(event) => handleBlur("name", event.target.value)}
            />
          </Field>
          <Field label="Email" htmlFor={FIELD_IDS.email} error={errors.email}>
            <TextInput
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={draft.email}
              onChange={(event) => setChecked("email", event.target.value)}
              onBlur={(event) => handleBlur("email", event.target.value)}
            />
          </Field>
        </div>

        <ChoiceChips
          multiple
          legend={<>What do you need?{OPTIONAL_MARK}</>}
          name="needs"
          options={needOptions}
          value={draft.needs}
          onChange={(next) => updateEnquiryDraft({ needs: next.filter(isEnquiryNeed) })}
        />

        <Field
          label="Message"
          htmlFor={FIELD_IDS.message}
          hint="What is the product, and where will the images be used?"
          error={errors.message}
        >
          <TextArea
            name="message"
            required
            value={draft.message}
            onChange={(event) => setChecked("message", event.target.value)}
            onBlur={(event) => handleBlur("message", event.target.value)}
          />
        </Field>

        <Field
          label="Link to files"
          htmlFor={FIELD_IDS.filesLink}
          optional
          hint="Dropbox, Google Drive, WeTransfer or a product page."
          error={errors.filesLink}
        >
          <TextInput
            type="url"
            name="filesLink"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={draft.filesLink}
            onChange={(event) => setChecked("filesLink", event.target.value)}
            onBlur={(event) => handleBlur("filesLink", event.target.value)}
          />
        </Field>

        <Field label="How did you find us?" htmlFor="enquiry-found" optional>
          <TextInput
            name="heardFrom"
            autoComplete="off"
            maxLength={ENQUIRY_LIMITS.short}
            value={draft.heardFrom}
            onChange={(event) => setText("heardFrom", event.target.value)}
          />
        </Field>

        {variant === "long" ? (
          <Disclosure title="Add more detail (optional)" headingLevel={2} className="border-t">
            <div className="grid gap-6 md:grid-cols-3">
              <Field label="Company" htmlFor="enquiry-company">
                <TextInput
                  name="company"
                  autoComplete="organization"
                  maxLength={ENQUIRY_LIMITS.short}
                  value={draft.company}
                  onChange={(event) => setText("company", event.target.value)}
                />
              </Field>
              <Field label="Deadline" htmlFor="enquiry-deadline">
                <TextInput
                  name="deadline"
                  autoComplete="off"
                  maxLength={ENQUIRY_LIMITS.short}
                  value={draft.deadline}
                  onChange={(event) => setText("deadline", event.target.value)}
                />
              </Field>
              <Field label="Budget" htmlFor="enquiry-budget">
                <TextInput
                  name="budget"
                  autoComplete="off"
                  maxLength={ENQUIRY_LIMITS.short}
                  value={draft.budget}
                  onChange={(event) => setText("budget", event.target.value)}
                />
              </Field>
            </div>
          </Disclosure>
        ) : null}

        {shownFailure ? (
          <div role="alert" className="rounded-card border border-hairline bg-surface-2 p-5">
            <p className="type-body text-fg">
              {shownFailure === "rate-limited"
                ? "Too many attempts. Please wait a few minutes, or email us."
                : "That didn't go through. Your message is safe: try again, or send it from your own mail app."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              {shownFailure === "rate-limited" ? null : (
                <Button type="submit" variant="secondary" loading={sending} loadingLabel="Sending…">
                  Try again
                </Button>
              )}
              <TextLink href={enquiryMailto(currentMailtoValues(draft, variant, activeStudy?.slug))}>
                Open in my mail app
              </TextLink>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col items-start gap-4">
          <Button type="submit" size="lg" loading={sending} loadingLabel="Sending…">
            {submitLabel}
          </Button>
          <p className="type-small text-fg-muted">
            Your details are only used to reply to your enquiry.{" "}
            <TextLink href="/privacy" variant="inline">
              Privacy policy
            </TextLink>
            {showReplyTime ? " We reply within one business day." : null}
          </p>
        </div>
      </form>
    </div>
  );
}

function currentMailtoValues(
  draft: EnquiryDraft,
  variant: "short" | "long",
  study: string | undefined,
): Partial<EnquiryPayload> {
  const long = variant === "long";
  return {
    name: draft.name,
    message: draft.message,
    needs: draft.needs,
    filesLink: draft.filesLink,
    company: long ? draft.company : "",
    deadline: long ? draft.deadline : "",
    budget: long ? draft.budget : "",
    study: study ?? "",
  };
}
