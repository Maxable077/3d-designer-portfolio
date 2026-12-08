import { cn, pad2 } from "@/lib/utils";

export type FigureProps = {
  /** The media, usually RevealImage with SmartImage. */
  children: React.ReactNode;
  /** Text, or a node such as an inline TextLink. */
  caption?: React.ReactNode;
  /** Renders "Fig. 03 · caption"; case pages only. */
  number?: number;
  className?: string;
};

export function Figure({
  children,
  caption,
  number,
  className,
}: FigureProps): React.JSX.Element {
  const label = number !== undefined ? `Fig. ${pad2(number)}` : null;
  const hasCaption = caption !== undefined && caption !== null && caption !== false && caption !== "";

  return (
    <figure className={cn(className)}>
      {children}
      {label || hasCaption ? (
        <figcaption className="type-caption mt-3 text-fg-muted">
          {label}
          {label && hasCaption ? " · " : null}
          {hasCaption ? caption : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
