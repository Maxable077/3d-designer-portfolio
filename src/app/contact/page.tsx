import type { Metadata } from "next";
import { ContactAside } from "@/components/contact/ContactAside";
import { WhatHappensNext } from "@/components/contact/WhatHappensNext";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Reveal } from "@/components/motion/Reveal";
import { FaqSection } from "@/components/sections/FaqSection";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { staticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = staticPageMetadata("contact");

export default function ContactPage() {
  return (
    <>
      <PageHero
        size="standard"
        label="Contact"
        titleLines={["Tell us about", "your product."]}
        intro="A few lines are enough. Add a link to files if you have them."
      />

      <Section tone="light" spaceTop="none" hideActionBar>
        <Container>
          <div className="grid-site gap-y-stack">
            {/* The form comes first in the DOM. The marker hides the footer's
                closing block on this page; the scroll margin keeps the anchor
                clear of the fixed header for links to /contact#enquiry. */}
            <div
              id="enquiry"
              data-no-closing-cta=""
              className="col-span-full scroll-mt-[calc(var(--header-h)+1.5rem)] lg:col-span-7"
            >
              <EnquiryForm source="contact" variant="long" />
            </div>

            <Reveal className="col-span-full lg:col-span-4 lg:col-start-9">
              <ContactAside />
            </Reveal>
          </div>
        </Container>
      </Section>

      <WhatHappensNext />

      {/* FAQ structured data is emitted on /services only. */}
      <FaqSection page="contact" jsonLd={false} />
    </>
  );
}
