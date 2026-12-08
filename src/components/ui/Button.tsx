import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "md" | "lg";

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  /** A string gets the label roll; other content gets no roll. */
  children: React.ReactNode;
};

export type ButtonProps = ButtonOwnProps &
  Omit<React.ComponentProps<"button">, keyof ButtonOwnProps> & {
    loading?: boolean;
    loadingLabel?: string;
  };

export type ButtonLinkProps = ButtonOwnProps & {
  href: string;
  external?: boolean;
  prefetch?: boolean;
  "aria-label"?: string;
};

const BASE =
  "btn type-button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border whitespace-nowrap select-none";

const SIZE: Record<ButtonSize, string> = {
  md: "h-11 px-5",
  lg: "h-13 px-7",
};

const VARIANT: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-fg text-surface",
  secondary: "border-field bg-transparent text-fg hover:border-fg",
};

function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
}: Omit<ButtonOwnProps, "children">): string {
  return cn(BASE, SIZE[size], VARIANT[variant], fullWidth && "w-full", className);
}

/* The label is rendered twice in a clipped box; on hover both copies move up (globals.css). */
function ButtonLabel({ children }: { children: React.ReactNode }) {
  if (typeof children !== "string") return <>{children}</>;
  return (
    <span className="btn-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

export function Button({
  variant,
  size,
  fullWidth,
  className,
  children,
  loading = false,
  loadingLabel,
  type = "button",
  disabled,
  ...rest
}: ButtonProps): React.JSX.Element {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
    >
      <ButtonLabel>{loading && loadingLabel ? loadingLabel : children}</ButtonLabel>
    </button>
  );
}

const NEW_TAB_NOTE = "(opens in a new tab)";

function isInternalHref(href: string): boolean {
  return (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#");
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  children,
  href,
  external = false,
  prefetch,
  "aria-label": ariaLabel,
}: ButtonLinkProps): React.JSX.Element {
  const classes = buttonClasses({ variant, size, fullWidth, className });
  const label =
    ariaLabel && external ? `${ariaLabel} ${NEW_TAB_NOTE}` : ariaLabel;

  const content = (
    <>
      <ButtonLabel>{children}</ButtonLabel>
      {external ? (
        <>
          <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.5} />
          <VisuallyHidden>{NEW_TAB_NOTE}</VisuallyHidden>
        </>
      ) : null}
    </>
  );

  if (external || !isInternalHref(href)) {
    return (
      <a
        href={href}
        className={classes}
        aria-label={label}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} prefetch={prefetch} className={classes} aria-label={label}>
      {content}
    </Link>
  );
}
