import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";

export type TextLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: "standalone" | "inline";
  external?: boolean;
  /** Appends a static arrow (aria-hidden). */
  arrow?: boolean;
  className?: string;
  "aria-current"?: "page";
};

export type TextButtonProps = Omit<React.ComponentProps<"button">, "className"> & {
  className?: string;
};

function isInternalHref(href: string): boolean {
  return (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#");
}

export function TextLink({
  href,
  children,
  variant = "standalone",
  external = false,
  arrow = false,
  className,
  "aria-current": ariaCurrent,
}: TextLinkProps): React.JSX.Element {
  const inline = variant === "inline";
  const classes = cn(inline ? "text-link-inline" : "text-link", className);

  const content = (
    <>
      {inline ? children : <span className="link-line">{children}</span>}
      {/* An icon, not an arrow character: the latin subset of Inter has no arrow glyphs. */}
      {arrow ? (
        <ArrowRight
          aria-hidden="true"
          size={16}
          strokeWidth={1.5}
          className={inline ? "ml-1 inline-block align-text-bottom" : "shrink-0"}
        />
      ) : null}
      {external ? (
        <>
          <ArrowUpRight
            aria-hidden="true"
            size={16}
            strokeWidth={1.5}
            className={inline ? "ml-0.5 inline-block align-text-bottom" : "shrink-0"}
          />
          <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
        </>
      ) : null}
    </>
  );

  if (external || !isInternalHref(href)) {
    return (
      <a
        href={href}
        className={classes}
        aria-current={ariaCurrent}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} aria-current={ariaCurrent}>
      {content}
    </Link>
  );
}

/** Same look as a standalone TextLink, for actions. */
export function TextButton({
  className,
  children,
  type = "button",
  ...rest
}: TextButtonProps): React.JSX.Element {
  return (
    <button
      {...rest}
      type={type}
      className={cn(
        "text-link disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <span className="link-line inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
}
