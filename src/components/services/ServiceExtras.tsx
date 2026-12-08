import { Reveal } from "@/components/motion/Reveal";
import { Heading } from "@/components/ui/Heading";
import { onRequestExtras, services } from "@/data/services";
import { SITE_LOCALE } from "@/lib/site";
import { cn } from "@/lib/utils";

export type ServiceExtrasProps = {
  className?: string;
};

/** The smaller offers under the service index: no images, smaller type. */
export function ServiceExtras({ className }: ServiceExtrasProps) {
  const secondary = services.filter((service) => service.emphasis === "secondary");
  if (secondary.length === 0 && onRequestExtras.length === 0) return null;

  const onRequest = new Intl.ListFormat(SITE_LOCALE, { style: "long", type: "conjunction" }).format(
    onRequestExtras,
  );

  return (
    <div className={cn("grid-site", className)}>
      <Reveal className="col-span-full grid gap-x-gap gap-y-6 border-t border-hairline pt-stack sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
        <Heading level={3} size="h4" className="text-fg-muted">
          Also available
        </Heading>
        <div className="sm:col-span-2">
          {secondary.length > 0 ? (
            <dl className="flex flex-col gap-6">
              {secondary.map((service) => (
                <div key={service.id} id={service.id} className="scroll-mt-(--header-h)">
                  <dt className="type-h4">{service.name}</dt>
                  <dd className="type-body mt-2 max-w-text text-fg-muted">{service.short}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {onRequestExtras.length > 0 ? (
            <p className={cn("type-body max-w-text text-fg-muted", secondary.length > 0 && "mt-6")}>
              On request: {onRequest}.
            </p>
          ) : null}
        </div>
      </Reveal>
    </div>
  );
}
