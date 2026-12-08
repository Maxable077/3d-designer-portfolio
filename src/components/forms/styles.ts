/**
 * Shared look of text controls: 16px text (no zoom on iOS), surface fill,
 * 1px field border, ink border on focus (the global focus ring adds the ring),
 * danger border while `aria-invalid` is true.
 */
export const CONTROL_CLASS =
  "block w-full rounded-field border border-field bg-surface px-4 type-body text-fg " +
  "placeholder:text-fg-muted transition-[border-color] duration-(--dur-micro) " +
  "focus:border-fg aria-[invalid=true]:border-danger disabled:opacity-50";
