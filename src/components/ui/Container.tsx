import { cn } from "@/lib/utils";

export type ContainerProps = {
  children: React.ReactNode;
  /** "full" keeps the gutters but has no max width. */
  size?: "site" | "narrow" | "text" | "full";
  as?: "div" | "header" | "footer" | "nav" | "article";
  className?: string;
};

const MAX_WIDTH: Record<NonNullable<ContainerProps["size"]>, string> = {
  site: "max-w-site",
  narrow: "max-w-narrow",
  text: "max-w-text",
  full: "",
};

export function Container({
  children,
  size = "site",
  as: Tag = "div",
  className,
}: ContainerProps): React.JSX.Element {
  return (
    <Tag className={cn("mx-auto w-full px-gutter", MAX_WIDTH[size], className)}>
      {children}
    </Tag>
  );
}
