import { cloneElement, isValidElement } from "react";
import { TextArea } from "@/components/forms/TextArea";
import { TextInput } from "@/components/forms/TextInput";
import { cn } from "@/lib/utils";

export type FieldProps = {
  label: React.ReactNode;
  /** The id of the control. Field sets it on the control when the control has none. */
  htmlFor: string;
  hint?: React.ReactNode;
  error?: string;
  /** Appends "(optional)" to the label. */
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
};

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
};

export function fieldHintId(id: string): string {
  return `${id}-hint`;
}

export function fieldErrorId(id: string): string {
  return `${id}-error`;
}

// Only real controls are wired automatically. A wrapper element would end up
// with the id and the ARIA attributes itself, so custom children wire their own
// control with fieldHintId() and fieldErrorId().
function isControl(node: React.ReactNode): node is React.ReactElement<ControlProps> {
  return (
    isValidElement(node) &&
    (node.type === TextInput ||
      node.type === TextArea ||
      node.type === "input" ||
      node.type === "textarea" ||
      node.type === "select")
  );
}

/**
 * Label above the control, hint and error below. A `TextInput`, `TextArea` or
 * native control passed as the only child gets `id`, `aria-describedby` and,
 * with an error, `aria-invalid` from here.
 */
export function Field({ label, htmlFor, hint, error, optional = false, className, children }: FieldProps) {
  const hintId = hint ? fieldHintId(htmlFor) : null;
  const errorId = error ? fieldErrorId(htmlFor) : null;

  let control = children;
  if (isControl(children)) {
    const describedBy = [children.props["aria-describedby"], hintId, errorId].filter(Boolean).join(" ");
    control = cloneElement(children, {
      id: children.props.id ?? htmlFor,
      "aria-describedby": describedBy || undefined,
      ...(error ? { "aria-invalid": true } : null),
    });
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="type-small font-medium text-fg">
        {label}
        {optional ? <span className="font-normal text-fg-muted"> (optional)</span> : null}
      </label>
      {control}
      {hintId ? (
        <p id={hintId} className="type-small text-fg-muted">
          {hint}
        </p>
      ) : null}
      {errorId ? (
        <p id={errorId} className="type-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
