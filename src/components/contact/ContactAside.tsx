import { Heading, Text } from "@/components/ui/Heading";
import { TextLink } from "@/components/ui/TextLink";
import { bookingCta } from "@/data/navigation";
import { confirmedPromises, hasWhatsApp, locationLine, studio } from "@/data/studio";
import { CONTACT_EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

export type ContactAsideProps = { className?: string };

const TITLE_ID = "contact-aside-title";

const ROW = "flex min-h-11 items-center border-b border-hairline py-2";

/**
 * The other ways to reach the studio. Email is always there; booking, WhatsApp
 * and the promises only render when the studio data has them.
 */
export function ContactAside({ className }: ContactAsideProps) {
  const booking = bookingCta();
  const whatsappHref =
    hasWhatsApp() && studio.whatsapp ? `https://wa.me/${studio.whatsapp}` : null;
  const promises = confirmedPromises();

  return (
    <aside
      aria-labelledby={TITLE_ID}
      className={cn(
        "flex flex-col gap-8 border-t border-hairline pt-stack",
        "lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:border-t-0 lg:pt-0",
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        <Heading level={2} size="h3" id={TITLE_ID}>
          Prefer email?
        </Heading>
        <Text muted>A sketch, a CAD file or a few photos is enough to start.</Text>
      </div>

      <ul className="flex flex-col border-t border-hairline">
        <li className={cn(ROW, "type-h4")}>
          <TextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</TextLink>
        </li>
        {booking ? (
          <li className={cn(ROW, "type-body")}>
            <TextLink href={booking.href}>{booking.label}</TextLink>
          </li>
        ) : null}
        {whatsappHref ? (
          <li className={cn(ROW, "type-body")}>
            <TextLink href={whatsappHref} external>
              Message on WhatsApp
            </TextLink>
          </li>
        ) : null}
      </ul>

      <div className="flex flex-col gap-4">
        <Text size="small" muted>
          {locationLine()}
        </Text>
        {promises.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {promises.map((promise) => (
              <li key={promise.id} className="type-small text-fg">
                {promise.title}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </aside>
  );
}
