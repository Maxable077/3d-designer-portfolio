export function VisuallyHidden({
  children,
  as: Tag = "span",
}: {
  children: React.ReactNode;
  as?: "span" | "div" | "p" | "h2" | "h3";
}): React.JSX.Element {
  return <Tag className="sr-only">{children}</Tag>;
}
