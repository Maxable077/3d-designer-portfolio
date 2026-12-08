import { cn } from "@/lib/utils";

export type SectionLabelProps = {
  children: React.ReactNode;
  as?: "p" | "span" | "div";
  className?: string;
};

/** Never a heading and never numbered. On images pass className="text-fg". */
export function SectionLabel({
  children,
  as: Tag = "p",
  className,
}: SectionLabelProps): React.JSX.Element {
  return <Tag className={cn("type-label text-fg-muted", className)}>{children}</Tag>;
}
