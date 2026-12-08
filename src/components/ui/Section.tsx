import { cn } from "@/lib/utils";

export type SectionTone = "light" | "alt" | "dark";
export type SectionSpace = "none" | "sm" | "md";

export type SectionProps = {
  children: React.ReactNode;
  tone?: SectionTone;
  space?: SectionSpace;
  spaceTop?: SectionSpace;
  spaceBottom?: SectionSpace;
  /** The large section edge: at most twice per page. */
  rounded?: "none" | "top" | "bottom";
  hero?: boolean;
  hideActionBar?: boolean;
  as?: "section" | "div" | "header" | "article";
  id?: string;
  className?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
};

const SPACE_TOP: Record<SectionSpace, string> = {
  none: "pt-0",
  sm: "pt-section-sm",
  md: "pt-section",
};

const SPACE_BOTTOM: Record<SectionSpace, string> = {
  none: "pb-0",
  sm: "pb-section-sm",
  md: "pb-section",
};

// overflow-clip, never overflow-hidden: hidden would turn the section into a scroll container
// and switch off every position: sticky inside it.
const ROUNDED: Record<NonNullable<SectionProps["rounded"]>, string> = {
  none: "",
  top: "overflow-clip rounded-t-section",
  bottom: "overflow-clip rounded-b-section",
};

export function Section({
  children,
  tone = "light",
  space = "md",
  spaceTop,
  spaceBottom,
  rounded = "none",
  hero = false,
  hideActionBar = false,
  as: Tag = "section",
  id,
  className,
  "aria-labelledby": ariaLabelledby,
  "aria-label": ariaLabel,
}: SectionProps): React.JSX.Element {
  return (
    <Tag
      id={id}
      data-tone={tone}
      data-hero={hero ? "" : undefined}
      data-hide-action-bar={hideActionBar ? "" : undefined}
      aria-labelledby={ariaLabelledby}
      aria-label={ariaLabel}
      // Relative and opaque: the footer curtain and the header tone detection rely on both.
      className={cn(
        "relative bg-surface text-fg",
        SPACE_TOP[spaceTop ?? space],
        SPACE_BOTTOM[spaceBottom ?? space],
        ROUNDED[rounded],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
