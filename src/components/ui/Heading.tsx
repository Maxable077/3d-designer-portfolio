import { RevealText } from "@/components/motion/RevealText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

type HeadingSize = "display" | "h1" | "h2" | "h3" | "h4" | "statement";

export type HeadingProps = {
  level: 1 | 2 | 3 | 4;
  /** Default follows the level (1: h1, 2: h2, 3: h3, 4: h4). */
  size?: HeadingSize;
  children: React.ReactNode;
  id?: string;
  className?: string;
};

export type TextProps = {
  children: React.ReactNode;
  size?: "lead" | "body" | "small" | "caption";
  muted?: boolean;
  as?: "p" | "span" | "div";
  className?: string;
};

export type SectionHeadingProps = {
  label?: string;
  title: string;
  titleId?: string;
  level?: 2 | 3;
  intro?: React.ReactNode;
  action?: React.ReactNode;
  /** split: title in columns 1 to 7, intro and action in 8 to 12 (from 1024px). */
  layout?: "stack" | "split";
  className?: string;
};

const HEADING_CLASS: Record<HeadingSize, string> = {
  display: "type-display",
  h1: "type-h1",
  h2: "type-h2",
  h3: "type-h3",
  h4: "type-h4",
  statement: "type-statement",
};

const LEVEL_SIZE: Record<HeadingProps["level"], HeadingSize> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
};

const LEVEL_TAG = { 1: "h1", 2: "h2", 3: "h3", 4: "h4" } as const;

const TEXT_CLASS: Record<NonNullable<TextProps["size"]>, string> = {
  lead: "type-lead",
  body: "type-body",
  small: "type-small",
  caption: "type-caption",
};

export function Heading({
  level,
  size,
  children,
  id,
  className,
}: HeadingProps): React.JSX.Element {
  const Tag = LEVEL_TAG[level];
  return (
    <Tag id={id} className={cn(HEADING_CLASS[size ?? LEVEL_SIZE[level]], className)}>
      {children}
    </Tag>
  );
}

export function Text({
  children,
  size = "body",
  muted = false,
  as: Tag = "p",
  className,
}: TextProps): React.JSX.Element {
  return (
    <Tag className={cn(TEXT_CLASS[size], muted && "text-fg-muted", className)}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  label,
  title,
  titleId,
  level = 2,
  intro,
  action,
  layout = "stack",
  className,
}: SectionHeadingProps): React.JSX.Element {
  const titleBlock = (
    <>
      {label ? <SectionLabel className="mb-4 lg:mb-6">{label}</SectionLabel> : null}
      <RevealText
        text={title}
        as={level === 2 ? "h2" : "h3"}
        id={titleId}
        className={level === 2 ? "type-h2" : "type-h3"}
      />
    </>
  );

  const introBlock = intro ? (
    <Text
      as={typeof intro === "string" ? "p" : "div"}
      size="lead"
      muted
      className="max-w-text"
    >
      {intro}
    </Text>
  ) : null;

  if (layout === "split") {
    return (
      <div className={cn("grid-site gap-y-6", className)}>
        <div className="col-span-full lg:col-span-7">{titleBlock}</div>
        {introBlock || action ? (
          <div className="col-span-full flex flex-col items-start gap-6 lg:col-span-5 lg:col-start-8 lg:self-end">
            {introBlock}
            {action}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-gap",
        className,
      )}
    >
      <div className="min-w-0">
        {titleBlock}
        {introBlock ? <div className="mt-6">{introBlock}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
