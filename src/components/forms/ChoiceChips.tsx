"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type ChoiceOption = { value: string; label: string };

type ChoiceChipsBase = {
  legend: React.ReactNode;
  name: string;
  options: ChoiceOption[];
  className?: string;
};

export type ChoiceChipsProps = ChoiceChipsBase &
  (
    | { multiple: true; value: string[]; onChange: (value: string[]) => void }
    | { multiple?: false; value: string | null; onChange: (value: string) => void }
  );

// The selected look follows the native :checked state, so a chip also reads
// correctly before hydration and without JavaScript.
const CHIP_CLASS =
  "group relative inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full " +
  "border border-field px-4 type-small text-fg transition-colors duration-(--dur-micro) " +
  "hover:border-fg has-checked:border-fg has-checked:bg-fg has-checked:text-surface " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus";

/** Real checkboxes (or radios) in a fieldset, styled as pills. */
export function ChoiceChips(props: ChoiceChipsProps) {
  const { legend, name, options, className } = props;

  const isChecked = (option: string) =>
    props.multiple ? props.value.includes(option) : props.value === option;

  const toggle = (option: string, checked: boolean) => {
    if (props.multiple) {
      // Keep the order of the options, whatever the order of the clicks.
      const next = options
        .map((item) => item.value)
        .filter((item) => (item === option ? checked : props.value.includes(item)));
      props.onChange(next);
    } else if (checked) {
      props.onChange(option);
    }
  };

  return (
    <fieldset className={cn("m-0 min-w-0 border-0 p-0", className)}>
      <legend className="mb-3 p-0 type-small font-medium text-fg">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={CHIP_CLASS}>
            <input
              type={props.multiple ? "checkbox" : "radio"}
              name={name}
              value={option.value}
              checked={isChecked(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
              className="sr-only"
            />
            <Check
              aria-hidden="true"
              size={16}
              strokeWidth={1.5}
              className="hidden shrink-0 group-has-checked:block"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
