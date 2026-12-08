import { ClosingCta } from "@/components/sections/ClosingCta";
import { CookieSettingsButton } from "@/components/shell/CookieSettingsButton";
import { FooterCurtain } from "@/components/shell/FooterCurtain";
import { Logo } from "@/components/shell/Logo";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { TextLink } from "@/components/ui/TextLink";
import { bookingCta, footerNav } from "@/data/navigation";
import { projectsInOrder } from "@/data/projects";
import { hasCompanyDetails, hasWhatsApp, locationLine, studio } from "@/data/studio";
import { CONTACT_EMAIL } from "@/lib/site";

function ColumnTitle({ id, children }: { id: string; children: string }) {
  // A label, not a heading: the closing block above can be hidden, which would skip a level.
  return (
    <p id={id} className="type-label mb-3 text-fg-muted">
      {children}
    </p>
  );
}

/** One dark closing block: call to action, link columns, bottom row, wordmark. */
export function Footer() {
  const { explore, legal } = footerNav();
  const studies = projectsInOrder();
  const booking = bookingCta();
  // "Book a call" is already in the Explore column while a booking URL is set.
  const showBooking = booking !== null && !explore.some((route) => route.path === booking.href);
  const { company, availability, social } = studio;
  const companyDetails = hasCompanyDetails()
    ? [company.legalName, company.kvk && `KvK ${company.kvk}`, company.vat && `VAT ${company.vat}`].filter(
        (detail): detail is string => Boolean(detail),
      )
    : [];

  return (
    <footer
      data-tone="dark"
      data-site-footer=""
      data-hide-action-bar=""
      // Starts one section radius underneath <main>, so the page ends in one large rounded edge.
      // Under 1024px it always ends with room for the mobile action bar (its height), so the
      // bar can never cover the last lines and the page height never changes while scrolling.
      className="mt-[calc(var(--radius-section)*-1)] bg-surface pt-(--radius-section) text-fg max-lg:pb-[calc(3.25rem+1.5rem+env(safe-area-inset-bottom))]"
    >
      <FooterCurtain />
      <ClosingCta />

      <Container>
        <Divider />
        <nav aria-label="Footer" className="type-small grid grid-cols-2 gap-x-gap gap-y-10 py-stack md:grid-cols-3">
          <div>
            <ColumnTitle id="footer-explore">Explore</ColumnTitle>
            <ul aria-labelledby="footer-explore">
              {explore.map((route) => (
                <li key={route.id}>
                  <TextLink href={route.path}>{route.label}</TextLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnTitle id="footer-studies">Studies</ColumnTitle>
            <ul aria-labelledby="footer-studies">
              {studies.map((project) => (
                <li key={project.slug}>
                  <TextLink href={`/work/${project.slug}`}>{project.title}</TextLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <ColumnTitle id="footer-contact">Contact</ColumnTitle>
            <ul aria-labelledby="footer-contact">
              <li>
                <TextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</TextLink>
              </li>
              {showBooking && booking ? (
                <li>
                  <TextLink href={booking.href}>{booking.label}</TextLink>
                </li>
              ) : null}
              {hasWhatsApp() ? (
                <li>
                  <TextLink href={`https://wa.me/${studio.whatsapp}`} external>
                    WhatsApp
                  </TextLink>
                </li>
              ) : null}
              <li>
                <TextLink href={social.instagram} external>
                  Instagram
                </TextLink>
              </li>
              {social.linkedin ? (
                <li>
                  <TextLink href={social.linkedin} external>
                    LinkedIn
                  </TextLink>
                </li>
              ) : null}
              <li className="mt-3 text-fg-muted">{locationLine()}</li>
            </ul>
          </div>
        </nav>

        <Divider />
        <div className="type-small flex flex-wrap items-center gap-x-6 gap-y-1 py-6 text-fg-muted">
          <p>© {new Date().getFullYear()} Populique</p>
          <ul className="flex flex-wrap items-center gap-x-6">
            {legal.map((route) => (
              <li key={route.id}>
                <TextLink href={route.path}>{route.label}</TextLink>
              </li>
            ))}
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
          {companyDetails.length > 0 ? <p>{companyDetails.join(" · ")}</p> : null}
          {availability.show ? <p className="lg:ml-auto">{availability.text}</p> : null}
        </div>
      </Container>

      <Container className="pb-6 lg:pb-8">
        <div aria-hidden="true">
          <Logo className="block h-auto w-full" />
        </div>
      </Container>
    </footer>
  );
}
