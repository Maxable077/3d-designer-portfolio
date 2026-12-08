import { Disclosure } from "@/components/motion/Disclosure";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import type { FaqEntry } from "@/data/faq";
import { cn } from "@/lib/utils";

export type FaqListProps = {
  entries: FaqEntry[];
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

/**
 * The bare list of questions, shared by `FaqSection` and the legacy `FAQAccordion`.
 * Every answer is in the server HTML: `Disclosure` is a native <details>.
 */
export function FaqList({ entries, headingLevel = 3, className }: FaqListProps) {
  return (
    <Stagger as="ul" className={cn("border-t border-hairline", className)}>
      {entries.map((entry) => (
        // Disclosure draws its own bottom hairline and bottom padding.
        <StaggerItem as="li" key={entry.id}>
          <Disclosure title={entry.question} headingLevel={headingLevel}>
            <p className="type-body max-w-text text-fg-muted">{entry.answer}</p>
          </Disclosure>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
