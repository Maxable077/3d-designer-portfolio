import { Fragment } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { SectionTone } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

export type BreadcrumbItem = { label: string; href?: string };

export type PageHeroProps = {
  size: "statement" | "standard" | "compact";
  tone?: SectionTone;
  label?: string;
  /** The h1, one entry per line (DESIGN.md 4.3). */
  titleLines: string[];
  intro?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  /** rounded-b-section; counts toward the limit of two per page. */
  rounded?: boolean;
  children?: React.ReactNode;
  className?: string;
};

const TITLE_CLASS: Record<PageHeroProps["size"], string> = {
  statement: "type-display",
  standard: "type-h1",
  compact: "type-h2",
};

const SPACE_CLASS: Record<PageHeroProps["size"], string> = {
  statement:
    "flex min-h-[70svh] flex-col justify-end pt-[calc(var(--header-h)+var(--spacing-section-sm))] pb-section-sm",
  standard: "pt-[calc(var(--header-h)+var(--spacing-section-sm))] pb-section-sm",
  compact: "pt-[calc(var(--header-h)+var(--spacing-stack))] pb-stack",
};

/* Custom properties drive the CSS-only entrance; the stagger index counts only what is rendered. */
function riseStyle(index: number): React.CSSProperties {
  return { "--i": index } as React.CSSProperties;
}

export function PageHero({
  size,
  tone = "light",
  label,
  titleLines,
  intro,
  actions,
  meta,
  breadcrumbs,
  rounded = false,
  children,
  className,
}: PageHeroProps): React.JSX.Element {
  let rise = 0;

  return (
    <header
      data-hero=""
      data-tone={tone}
      className={cn(
        "relative bg-surface text-fg",
        SPACE_CLASS[size],
        // Clip, not hidden: children may be sticky (see Section).
        rounded && "overflow-clip rounded-b-section",
        className,
      )}
    >
      <Container>
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumbs items={breadcrumbs} className="mb-6 lg:mb-8" />
        ) : null}
        {label ? <SectionLabel className="mb-4 lg:mb-6">{label}</SectionLabel> : null}
        <div className="grid-site">
          <h1 className={cn(TITLE_CLASS[size], "col-span-full lg:col-span-10")}>
            {titleLines.map((line, index) => (
              <Fragment key={`${index}-${line}`}>
                {index > 0 ? " " : null}
                <span
                  className="hero-line"
                  style={{ "--line": index } as React.CSSProperties}
                >
                  <span>{line}</span>
                </span>
              </Fragment>
            ))}
          </h1>
        </div>
        {intro ? (
          typeof intro === "string" ? (
            <p
              className="type-lead hero-rise mt-6 max-w-text text-fg-muted lg:mt-8"
              style={riseStyle(rise++)}
            >
              {intro}
            </p>
          ) : (
            <div
              className="type-lead hero-rise mt-6 max-w-text text-fg-muted lg:mt-8"
              style={riseStyle(rise++)}
            >
              {intro}
            </div>
          )
        ) : null}
        {actions ? (
          <div
            className="hero-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-10"
            style={riseStyle(rise++)}
          >
            {actions}
          </div>
        ) : null}
        {meta ? (
          <div
            className="type-small hero-rise mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-muted"
            style={riseStyle(rise++)}
          >
            {meta}
          </div>
        ) : null}
        {children ? <div className="mt-stack">{children}</div> : null}
      </Container>
    </header>
  );
}
