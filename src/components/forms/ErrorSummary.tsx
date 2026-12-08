"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type ErrorSummaryProps = {
  /** The errors of the last failed submit, by field name. Render the summary only after a failed submit. */
  errors: Partial<Record<string, string>>;
  /** The id of each field's control, by the same field names. */
  fieldIds: Partial<Record<string, string>>;
  /** Change this value on every failed submit to move focus to the summary again. */
  focusToken?: number | string;
  className?: string;
};

/**
 * Lists the errors of a failed submit as links to their fields. Takes focus
 * when it appears, so keyboard and screen-reader users land on it. Renders
 * nothing while there are no errors.
 */
export function ErrorSummary({ errors, fieldIds, focusToken, className }: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].length > 0,
  );
  const hasErrors = entries.length > 0;

  useEffect(() => {
    if (hasErrors) ref.current?.focus();
  }, [hasErrors, focusToken]);

  if (!hasErrors) return null;

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className={cn("rounded-card border border-danger bg-surface px-5 py-4", className)}
    >
      <p className="type-h4 text-fg">
        Please check {entries.length} {entries.length === 1 ? "field" : "fields"}.
      </p>
      <ul className="mt-1">
        {entries.map(([field, message]) => {
          const id = fieldIds[field];
          return (
            <li key={field}>
              {id ? (
                <a
                  href={`#${id}`}
                  onClick={(event) => {
                    const control = document.getElementById(id);
                    if (!control) return;
                    // A plain anchor only scrolls; the field should also take focus.
                    event.preventDefault();
                    control.focus();
                  }}
                  className="inline-flex min-h-11 items-center type-small text-danger underline underline-offset-4"
                >
                  {message}
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center type-small text-danger">{message}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
