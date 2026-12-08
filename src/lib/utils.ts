import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge only knows the default theme. Teaching it the site tokens lets a
// className override win as expected (for example "py-0" over "py-section").
const twMerge = extendTailwindMerge<"type-scale">({
  extend: {
    theme: {
      // Never call a spacing token "block": Tailwind would turn `inline-block` into `inline-size: var(--spacing-block)`.
      spacing: ["section", "section-sm", "stack", "gutter", "gap"],
      container: ["site", "narrow", "text"],
      radius: ["image", "field", "card", "section"],
      shadow: ["float"],
      font: ["display"],
    },
    classGroups: {
      "type-scale": [
        {
          type: [
            "display",
            "h1",
            "h2",
            "statement",
            "h3",
            "h4",
            "lead",
            "body",
            "small",
            "caption",
            "label",
            "button",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type AspectRatio = "16/9" | "4/3" | "3/2" | "1/1" | "4/5" | "3/4";

export const ASPECT_CLASS: Record<AspectRatio, string> = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-[1/1]",
  "4/5": "aspect-[4/5]",
  "3/4": "aspect-[3/4]",
};

/** 3 -> "03" */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
