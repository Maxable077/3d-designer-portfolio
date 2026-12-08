import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BreadcrumbItem } from "@/components/ui/PageHero";
import { cn } from "@/lib/utils";

export type BreadcrumbsProps = { items: BreadcrumbItem[]; className?: string };

/* Under 768px only the parent shows, as a back link; from 768px the full trail. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps): React.JSX.Element {
  const lastIndex = items.length - 1;
  const parentIndex = lastIndex - 1;

  return (
    <nav aria-label="Breadcrumb" className={cn("type-small", className)}>
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, index) => {
          const isLast = index === lastIndex;
          const isParent = index === parentIndex;

          return (
            <li
              key={`${index}-${item.label}`}
              className={cn("items-center gap-x-2", isParent ? "flex" : "hidden md:flex")}
            >
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-link text-fg-muted transition-colors duration-(--dur-micro) hover:text-fg"
                >
                  {isParent ? (
                    <ArrowLeft
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.5}
                      className="shrink-0 md:hidden"
                    />
                  ) : null}
                  <span className="link-line">{item.label}</span>
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "text-fg" : "text-fg-muted"}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <span aria-hidden="true" className="hidden text-fg-muted md:inline">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
