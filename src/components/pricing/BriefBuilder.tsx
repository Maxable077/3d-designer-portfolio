"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { Check } from "lucide-react";
import { track } from "@vercel/analytics";
import { ErrorSummary } from "@/components/forms/ErrorSummary";
import { Field } from "@/components/forms/Field";
import { TextArea } from "@/components/forms/TextArea";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { TextButton, TextLink } from "@/components/ui/TextLink";
import {
  ENQUIRY_LIMITS,
  enquiryMailto,
  isEnquiryNeed,
  submitEnquiry,
  validateEnquiry,
  validateEnquiryField,
  type EnquiryErrors,
  type EnquiryNeed,
  type EnquiryPayload,
  type EnquiryResult,
  type EnquirySource,
} from "@/lib/enquiry";
import {
  BRIEF_QUESTIONS,
  BRIEF_STEP_COUNT,
  NEEDS_UNSURE,
  PRODUCT_OPTIONS,
  SCALE_OPTIONS,
  START_OPTIONS,
  clearEstimateScope,
  emptyBriefDraft,
  formatEstimateMessage,
  needsLabel,
  optionLabel,
  readBriefDraft,
  saveBriefDraft,
  type BriefDraft,
  type BriefOption,
} from "@/lib/estimate-scope";
import { reportEnquiryConversion } from "@/lib/google-ads";
import { hubSignal } from "@/lib/hub-meter";
import { DISTANCE, INSTANT, TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type BriefBuilderProps = {
  /** The five services plus "Not sure yet". Passed from the server so the data files stay out of this bundle. */
  needOptions: BriefOption[];
  /** True only when the studio has confirmed the reply-time promise. */
  replyPromise?: boolean;
  className?: string;
};

type ContactField = "name" | "email" | "message";
type Status = "idle" | "sending" | "failed" | "rate-limited";

const SOURCE: EnquirySource = "pricing";
const FORM_LABEL = "Project brief";
const SUBMIT_LABEL = "Send my brief";
const NEEDS_HINT = "Choose all that apply.";
const MESSAGE_HINT = "What is the product, and where will the images be used?";
const FAILED_TEXT =
  "That didn't go through. Your message is safe: try again, or send it from your own mail app.";
const RATE_LIMITED_TEXT = "Too many attempts. Please wait a few minutes, or email us.";
const FIELD_IDS = {
  name: "brief-name",
  email: "brief-email",
  message: "brief-message",
  filesLink: "brief-message",
};
// A pointer click on a single-choice option moves on after this pause, so the choice is seen first.
const AUTO_ADVANCE_MS = 300;
// Covers the step change after an automatic move: 200 ms exit plus 400 ms enter.
const AUTO_ADVANCE_GUARD_MS = 800;

// The server HTML is the complete stacked form. Where the browser reports that scripting is on,
// CSS already lays it out as step 1 of the wizard, so nothing moves when the page hydrates.
// Browsers that do not know the media feature keep the stacked form until then.
const NO_SCRIPT_ONLY = "[@media(scripting:enabled)]:hidden";
const SCRIPT_ONLY_BLOCK = "hidden [@media(scripting:enabled)]:block";
const SCRIPT_ONLY_FLEX = "hidden [@media(scripting:enabled)]:flex";
// Sticky on phones so Back and Continue stay within thumb reach on long steps.
const ACTION_ROW =
  "sticky bottom-0 z-(--z-raised) mt-stack items-center gap-4 border-t border-hairline bg-surface pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:border-t-0 md:bg-transparent md:pt-0 md:pb-0";

// The second click of a double click on "Continue" lands on the submit button that takes its
// place on the last step. It must not send (or validate) anything.
function ignoreRepeatClick(event: React.MouseEvent) {
  if (event.detail > 1) event.preventDefault();
}

const STEP_VARIANTS: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * DISTANCE.md }),
  center: { opacity: 1, x: 0, transition: TRANSITION.base },
  exit: (direction: number) => ({
    opacity: 0,
    x: -direction * DISTANCE.md,
    transition: TRANSITION.micro,
  }),
};

const subscribeNever = () => () => {};

/** False on the server and during hydration, true afterwards. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/**
 * The server HTML is one complete form with every question stacked, so it works without JavaScript.
 * After hydration the same questions are shown one step at a time.
 */
export function BriefBuilder(props: BriefBuilderProps): React.JSX.Element {
  const hydrated = useHydrated();
  return hydrated ? <BriefWizard {...props} /> : <BriefStatic {...props} />;
}

function BriefStatic({ needOptions, replyPromise, className }: BriefBuilderProps) {
  return (
    <form
      method="post"
      action="/api/contact"
      aria-label={FORM_LABEL}
      data-hide-action-bar=""
      className={cn("relative", className)}
    >
      <input type="hidden" name="source" value={SOURCE} />
      {/* Keeps the brief summary non-empty on a plain form post, so the message stays optional there too. */}
      <input type="hidden" name="brief_form" value="Brief builder" />
      <Honeypot />

      {/* Same block as the wizard's first step, so the hand-over at hydration is not visible. */}
      <div className={cn("mb-stack", SCRIPT_ONLY_BLOCK)}>
        <p className="type-label text-fg-muted">Step 1 of {BRIEF_STEP_COUNT}</p>
        <div aria-hidden="true" className="mt-3 h-px w-full bg-hairline">
          <div
            className="h-px origin-left bg-fg"
            style={{ transform: `scaleX(${1 / BRIEF_STEP_COUNT})` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-stack sm:min-h-64">
        <StepFieldset legend={BRIEF_QUESTIONS.product} active>
          <OptionList name="brief_product" type="radio" options={PRODUCT_OPTIONS} />
        </StepFieldset>
        <StepFieldset legend={BRIEF_QUESTIONS.start}>
          <OptionList name="brief_start" type="radio" options={START_OPTIONS} />
        </StepFieldset>
        <StepFieldset legend={BRIEF_QUESTIONS.needs} hint={NEEDS_HINT}>
          <OptionList name="needs" type="checkbox" options={needOptions} />
        </StepFieldset>
        <StepFieldset legend={BRIEF_QUESTIONS.scale}>
          <OptionList name="brief_scale" type="radio" options={SCALE_OPTIONS} />
        </StepFieldset>
        <StepFieldset legend={BRIEF_QUESTIONS.contact}>
          <ContactFields />
        </StepFieldset>
      </div>

      {/* Takes over once the wizard is mounted; until then it only holds the place. */}
      <div className={cn(ACTION_ROW, SCRIPT_ONLY_FLEX)}>
        <Button size="lg" className="ml-auto max-md:flex-1">
          Continue
        </Button>
      </div>
      <div className={cn("mt-stack", NO_SCRIPT_ONLY)}>
        <Button type="submit" size="lg">
          {SUBMIT_LABEL}
        </Button>
      </div>
      <PrivacyNote replyPromise={replyPromise} className={NO_SCRIPT_ONLY} />
    </form>
  );
}

function BriefWizard({ needOptions, replyPromise, className }: BriefBuilderProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [draft, setDraft] = useState<BriefDraft>(() => restoreDraft(needOptions));
  const [direction, setDirection] = useState<1 | -1>(1);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  // The summary lists the errors of the last failed submit only; the token moves focus to it again.
  const [summaryErrors, setSummaryErrors] = useState<EnquiryErrors>({});
  const [summaryToken, setSummaryToken] = useState(0);
  const [status, setStatus] = useState<Status>("idle");

  const honeypotRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  const sent = useRef(false);
  const advanceTimer = useRef<number | undefined>(undefined);
  // When the last automatic step change happened. A click on "Continue" or "Send" that lands
  // while that step is still sliding in was meant for the step before it and is ignored.
  const advancedAt = useRef(0);

  const needLabels = useMemo(
    () => Object.fromEntries(needOptions.map((option) => [option.value, option.label])),
    [needOptions],
  );

  const step = draft.step;

  useEffect(() => {
    if (!sent.current) saveBriefDraft(draft);
  }, [draft]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  function update(patch: Partial<BriefDraft>) {
    const now = Date.now();
    if (draft.startedAt === null) {
      track("enquiry_start", { source: SOURCE });
      hubSignal("form_start");
    }
    setDraft((current) => ({ ...current, ...patch, startedAt: current.startedAt ?? now }));
  }

  function goTo(target: number) {
    window.clearTimeout(advanceTimer.current);
    const next = Math.min(BRIEF_STEP_COUNT, Math.max(1, target));
    if (next === step) return;
    moved.current = true;
    setDirection(next > step ? 1 : -1);
    setSummaryErrors({});
    setDraft((current) => ({ ...current, step: next }));
    track("brief_step", { step: next });
    hubSignal("brief_step", { v: next });
  }

  function scheduleAdvance() {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      advancedAt.current = Date.now();
      goTo(step + 1);
    }, AUTO_ADVANCE_MS);
  }

  function toggleNeed(value: string) {
    if (value === NEEDS_UNSURE) {
      update({ assets: [], assetsOpen: !draft.assetsOpen });
      return;
    }
    update({
      assetsOpen: false,
      assets: draft.assets.includes(value)
        ? draft.assets.filter((id) => id !== value)
        : [...draft.assets, value],
    });
  }

  function setContact(field: ContactField, value: string) {
    if (field === "name") update({ name: value });
    else if (field === "email") update({ email: value });
    else update({ message: value });
  }

  // The message may stay empty: the shared validation accepts that when a brief summary is sent.
  function buildPayload(): EnquiryPayload {
    return {
      name: draft.name,
      email: draft.email,
      message: draft.message,
      needs: selectedNeeds(draft),
      filesLink: "",
      heardFrom: "",
      company: "",
      deadline: "",
      budget: "",
      study: "",
      packageId: "",
      briefSummary: formatEstimateMessage(draft, needLabels),
      source: SOURCE,
      pageUrl: window.location.href,
      referrer: document.referrer,
      // Set by the first answer or keystroke, so it is never empty once there is something to send.
      startedAt: draft.startedAt ?? 0,
      website: honeypotRef.current?.value ?? "",
    };
  }

  // An empty field is only reported on submit, so tabbing through does not raise errors early.
  function validateOnBlur(field: "name" | "email") {
    if (!draft[field].trim() && !errors[field]) return;
    const message = validateEnquiryField(field, draft[field]);
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
    // A corrected field leaves the summary; a new problem found here never enters it (no focus jump).
    if (!message && summaryErrors[field]) {
      setSummaryErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  function showErrors(next: EnquiryErrors) {
    setStatus("idle");
    setErrors(next);
    setSummaryErrors(next);
    setSummaryToken((token) => token + 1);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Enter on an earlier step means "Continue", never "send".
    if (step < BRIEF_STEP_COUNT) {
      goTo(step + 1);
      return;
    }
    if (status === "sending") return;

    const checked = validateEnquiry(buildPayload());
    if (!checked.ok) {
      track("enquiry_error", { source: SOURCE, code: "validation" });
      showErrors(checked.errors);
      return;
    }

    setErrors({});
    setSummaryErrors({});
    setStatus("sending");
    let result: EnquiryResult;
    try {
      result = await submitEnquiry(checked.data);
    } catch {
      result = { ok: false, code: "network" };
    }

    if (result.ok) {
      sent.current = true;
      reportEnquiryConversion();
      track("enquiry_submit", { source: SOURCE });
      hubSignal("form_submit");
      clearEstimateScope();
      router.push("/thank-you");
      return;
    }

    track("enquiry_error", { source: SOURCE, code: result.code });
    if (result.code === "validation" && result.errors && Object.keys(result.errors).length > 0) {
      showErrors(result.errors);
      return;
    }
    setStatus(result.code === "rate-limited" ? "rate-limited" : "failed");
  }

  let content: React.ReactNode;
  if (step === 1) {
    content = (
      <StepFieldset legend={BRIEF_QUESTIONS.product} active focusOnMount={moved}>
        <OptionList
          name="brief_product"
          type="radio"
          options={PRODUCT_OPTIONS}
          values={draft.productComplexity ? [draft.productComplexity] : []}
          onToggle={(value) => update({ productComplexity: value })}
          onPointerPick={scheduleAdvance}
        />
      </StepFieldset>
    );
  } else if (step === 2) {
    content = (
      <StepFieldset legend={BRIEF_QUESTIONS.start} active focusOnMount={moved}>
        <OptionList
          name="brief_start"
          type="radio"
          options={START_OPTIONS}
          values={draft.startingPoint ? [draft.startingPoint] : []}
          onToggle={(value) => update({ startingPoint: value })}
          onPointerPick={scheduleAdvance}
        />
      </StepFieldset>
    );
  } else if (step === 3) {
    content = (
      <StepFieldset legend={BRIEF_QUESTIONS.needs} hint={NEEDS_HINT} active focusOnMount={moved}>
        <OptionList
          name="needs"
          type="checkbox"
          options={needOptions}
          values={draft.assetsOpen ? [NEEDS_UNSURE] : draft.assets}
          onToggle={toggleNeed}
        />
      </StepFieldset>
    );
  } else if (step === 4) {
    content = (
      <StepFieldset legend={BRIEF_QUESTIONS.scale} active focusOnMount={moved}>
        <OptionList
          name="brief_scale"
          type="radio"
          options={SCALE_OPTIONS}
          values={draft.scale ? [draft.scale] : []}
          onToggle={(value) => update({ scale: value })}
          onPointerPick={scheduleAdvance}
        />
      </StepFieldset>
    );
  } else {
    const answers = [
      { step: 1, question: BRIEF_QUESTIONS.product, answer: optionLabel(PRODUCT_OPTIONS, draft.productComplexity) },
      { step: 2, question: BRIEF_QUESTIONS.start, answer: optionLabel(START_OPTIONS, draft.startingPoint) },
      { step: 3, question: BRIEF_QUESTIONS.needs, answer: needsLabel(draft, needLabels) },
      { step: 4, question: BRIEF_QUESTIONS.scale, answer: optionLabel(SCALE_OPTIONS, draft.scale) },
    ];
    content = (
      <StepFieldset legend={BRIEF_QUESTIONS.contact} active focusOnMount={moved}>
        <ErrorSummary
          errors={summaryErrors}
          fieldIds={FIELD_IDS}
          focusToken={summaryToken}
          className="mb-8"
        />
        <dl className="mb-stack border-t border-hairline">
          {answers.map((row) => (
            <div key={row.step} className="border-b border-hairline py-2">
              <dt className="type-small text-fg-muted">{row.question}</dt>
              <dd className="flex items-center justify-between gap-4">
                <span className={cn("type-body min-w-0", !row.answer && "text-fg-muted")}>
                  {row.answer ?? "Not answered"}
                </span>
                <TextButton onClick={() => goTo(row.step)} aria-label={`Change: ${row.question}`}>
                  Change
                </TextButton>
              </dd>
            </div>
          ))}
        </dl>
        <ContactFields
          draft={draft}
          errors={errors}
          onChange={setContact}
          onBlur={validateOnBlur}
        />
      </StepFieldset>
    );
  }

  return (
    <form
      method="post"
      action="/api/contact"
      noValidate
      onSubmit={handleSubmit}
      aria-label={FORM_LABEL}
      data-hide-action-bar=""
      className={cn("relative", className)}
    >
      <Honeypot inputRef={honeypotRef} />

      <div className="mb-stack">
        <p className="type-label text-fg-muted" aria-live="polite">
          Step {step} of {BRIEF_STEP_COUNT}
        </p>
        <div aria-hidden="true" className="mt-3 h-px w-full bg-hairline">
          <motion.div
            className="h-px origin-left bg-fg"
            initial={false}
            animate={{ scaleX: step / BRIEF_STEP_COUNT }}
            transition={reducedMotion ? INSTANT : TRANSITION.base}
          />
        </div>
      </div>

      <div className="sm:min-h-64">
        {reducedMotion ? (
          <div key={step}>{content}</div>
        ) : (
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {content}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {step === BRIEF_STEP_COUNT && (status === "failed" || status === "rate-limited") ? (
        <div role="alert" className="mt-8 rounded-card border border-hairline bg-surface-2 p-5">
          <p className="type-body">{status === "failed" ? FAILED_TEXT : RATE_LIMITED_TEXT}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            {status === "failed" ? (
              <Button type="submit" variant="secondary">
                Try again
              </Button>
            ) : null}
            <TextLink
              href={enquiryMailto({
                name: draft.name,
                message: draft.message,
                needs: selectedNeeds(draft),
                briefSummary: formatEstimateMessage(draft, needLabels),
              })}
            >
              Open in my mail app
            </TextLink>
          </div>
        </div>
      ) : null}

      <div className={cn(ACTION_ROW, "flex")}>
        {step > 1 ? <TextButton onClick={() => goTo(step - 1)}>Back</TextButton> : null}
        {step < BRIEF_STEP_COUNT ? (
          // The keys make these two separate DOM buttons. With one shared node, the click on
          // "Continue" at step 4 would end on a button that has just become type="submit".
          <Button
            key="continue"
            size="lg"
            className="ml-auto max-md:flex-1"
            onClick={() => {
              if (Date.now() - advancedAt.current < AUTO_ADVANCE_GUARD_MS) return;
              goTo(step + 1);
            }}
          >
            Continue
          </Button>
        ) : (
          <Button
            key="send"
            type="submit"
            size="lg"
            className="ml-auto max-md:flex-1"
            onClick={(event) => {
              if (Date.now() - advancedAt.current < AUTO_ADVANCE_GUARD_MS) event.preventDefault();
              else ignoreRepeatClick(event);
            }}
            loading={status === "sending"}
            loadingLabel="Sending…"
          >
            {SUBMIT_LABEL}
          </Button>
        )}
      </div>

      {step === BRIEF_STEP_COUNT ? <PrivacyNote replyPromise={replyPromise} /> : null}
    </form>
  );
}

function selectedNeeds(draft: BriefDraft): EnquiryNeed[] {
  const values = draft.assetsOpen ? [NEEDS_UNSURE] : draft.assets;
  return values.filter(isEnquiryNeed);
}

function restoreDraft(needOptions: BriefOption[]): BriefDraft {
  const saved = readBriefDraft();
  if (!saved) return emptyBriefDraft();
  const known = new Set(needOptions.map((option) => option.value));
  return { ...saved, assets: saved.assets.filter((id) => known.has(id)) };
}

type StepFieldsetProps = {
  legend: string;
  hint?: string;
  /**
   * The step on screen. The wizard only ever renders that one; in the server form the other
   * steps are hidden by CSS wherever scripting is on.
   */
  active?: boolean;
  /** Read once on mount: true after the visitor has moved between steps, so focus follows them. */
  focusOnMount?: React.RefObject<boolean>;
  children: React.ReactNode;
};

function StepFieldset({ legend, hint, active = false, focusOnMount, children }: StepFieldsetProps) {
  const legendRef = useRef<HTMLLegendElement>(null);

  useEffect(() => {
    if (focusOnMount?.current) legendRef.current?.focus();
  }, [focusOnMount]);

  return (
    <fieldset
      data-brief-step=""
      data-active={active ? "" : undefined}
      className={cn("min-w-0", !active && NO_SCRIPT_ONLY)}
    >
      <legend
        ref={legendRef}
        tabIndex={-1}
        className="type-h3 scroll-mt-6"
      >
        {legend}
      </legend>
      {hint ? <p className="type-small mt-2 text-fg-muted">{hint}</p> : null}
      <div className="mt-6">{children}</div>
    </fieldset>
  );
}

type OptionListProps = {
  name: string;
  type: "radio" | "checkbox";
  options: BriefOption[];
  /** Left out in the server form: the inputs then stay uncontrolled and CSS alone shows the state. */
  values?: string[];
  onToggle?: (value: string) => void;
  /** Called for a pointer click only; keyboard users move on with "Continue". */
  onPointerPick?: () => void;
};

function OptionList({ name, type, options, values, onToggle, onPointerPick }: OptionListProps) {
  const viaPointer = useRef(false);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => (
        <label
          key={option.value}
          onPointerDown={() => {
            viaPointer.current = true;
          }}
          className="group type-body relative flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-field border border-field bg-surface px-4 py-3 text-fg transition-colors duration-(--dur-micro) hover:border-fg has-[:checked]:border-fg has-[:checked]:bg-fg has-[:checked]:text-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-focus"
        >
          <input
            type={type}
            name={name}
            value={option.value}
            className="sr-only"
            {...(values
              ? {
                  checked: values.includes(option.value),
                  onChange: () => onToggle?.(option.value),
                }
              : {})}
            onKeyDown={() => {
              viaPointer.current = false;
            }}
            onClick={() => {
              if (viaPointer.current) onPointerPick?.();
              viaPointer.current = false;
            }}
          />
          <span>{option.label}</span>
          <Check
            aria-hidden="true"
            size={16}
            strokeWidth={1.5}
            className="shrink-0 scale-75 opacity-0 transition-[opacity,scale] duration-(--dur-micro) group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
          />
        </label>
      ))}
    </div>
  );
}

type ContactFieldsProps = {
  /** Left out in the server form, where the fields are uncontrolled and the browser checks them. */
  draft?: Pick<BriefDraft, ContactField>;
  errors?: EnquiryErrors;
  onChange?: (field: ContactField, value: string) => void;
  onBlur?: (field: "name" | "email") => void;
};

function ContactFields({ draft, errors = {}, onChange, onBlur }: ContactFieldsProps) {
  const bind = (field: ContactField) =>
    draft
      ? {
          value: draft[field],
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            onChange?.(field, event.target.value),
        }
      : {};

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Name" htmlFor={FIELD_IDS.name} error={errors.name}>
          <TextInput
            id={FIELD_IDS.name}
            name="name"
            autoComplete="name"
            required
            maxLength={ENQUIRY_LIMITS.name}
            invalid={Boolean(errors.name)}
            onBlur={() => onBlur?.("name")}
            {...bind("name")}
          />
        </Field>
        <Field label="Email" htmlFor={FIELD_IDS.email} error={errors.email}>
          <TextInput
            id={FIELD_IDS.email}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            required
            maxLength={ENQUIRY_LIMITS.email}
            invalid={Boolean(errors.email)}
            onBlur={() => onBlur?.("email")}
            {...bind("email")}
          />
        </Field>
      </div>
      <Field
        label="Message"
        htmlFor={FIELD_IDS.message}
        hint={MESSAGE_HINT}
        error={errors.message}
        optional
      >
        <TextArea
          id={FIELD_IDS.message}
          name="message"
          maxLength={ENQUIRY_LIMITS.message}
          invalid={Boolean(errors.message)}
          {...bind("message")}
        />
      </Field>
    </div>
  );
}

function Honeypot({ inputRef }: { inputRef?: React.Ref<HTMLInputElement> }) {
  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor="brief-website">Website</label>
      <input
        ref={inputRef}
        id="brief-website"
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  );
}

function PrivacyNote({
  replyPromise = false,
  className,
}: {
  replyPromise?: boolean;
  className?: string;
}) {
  return (
    <p className={cn("type-small mt-4 text-fg-muted", className)}>
      Your details are only used to reply to your enquiry.
      {replyPromise ? " We reply within one business day." : null}{" "}
      <TextLink href="/privacy" variant="inline">
        Privacy policy
      </TextLink>
    </p>
  );
}
