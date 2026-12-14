import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  LegalCompanyDetails,
  LegalContents,
  LegalPageShell,
  LegalSection,
} from "@/components/LegalPageShell";
import { staticPageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = staticPageMetadata("privacy");

// PROPOSAL FOR THE OWNER TO REVIEW. This text describes what the code of this site does
// (hosting and cookieless analytics on Vercel, the Google Ads tag after consent, enquiry
// delivery through Resend with Web3Forms as fallback, an ntfy push with at most a first
// name, the form draft in session storage, the cookie choice in local storage, a copy of
// each enquiry and cookie-free visitor statistics in the studio's own Hub). It is not
// legal advice. Keep it in step with the code, and have it checked before relying on it.
// Company details come from studio.company in src/data/studio.ts.
const sections: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          Populique (&quot;we&quot;, &quot;us&quot; or &quot;our&quot;) is a product CGI studio based in
          the Netherlands. This policy explains how we handle personal data when you visit{" "}
          <strong>populique.com</strong> or contact us about a project.
        </p>
        <LegalCompanyDetails />
        <p>
          For any question about privacy, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </>
    ),
  },
  {
    id: "data-we-collect",
    title: "Data we collect",
    body: (
      <>
        <p>Depending on how you use the site and work with us, we may handle:</p>
        <ul>
          <li>
            <strong>Enquiry details.</strong> What you enter in the enquiry form: your name, email
            address and message, and, if you choose to add them, what you need, a link to your files,
            how you found us, your company, deadline and budget. With the enquiry we also receive the
            page it was sent from and the page that referred you to the site.
          </li>
          <li>
            <strong>Project information.</strong> References, CAD files, sketches, moodboards and other
            materials you share for a quote or for production.
          </li>
          <li>
            <strong>Usage data.</strong> Pages visited, device type, browser, approximate location and
            referral source, collected through hosting logs and analytics.
          </li>
          <li>
            <strong>Communications.</strong> Emails and messages exchanged while we discuss or deliver a
            project.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "enquiry-form",
    title: "What happens when you send an enquiry",
    body: (
      <>
        <ul>
          <li>
            Your enquiry is sent to us by email through Resend, an email delivery service. If that
            delivery fails, your browser may send the enquiry through Web3Forms, a form delivery
            service, instead.
          </li>
          <li>
            A copy of your enquiry is stored in our own client management system, the Populique Hub,
            so that we can follow it up. The Hub runs on Vercel with its database at Neon, both in
            Frankfurt (EU), and only we can sign in to it.
          </li>
          <li>
            We receive a push notification through the ntfy notification service to tell us an enquiry
            has arrived. It contains your first name at most: no email address, company or message
            text.
          </li>
          <li>
            While you fill in the enquiry form or the brief builder, a draft of what you typed,
            including your name, email address and message, is kept in your browser&apos;s session
            storage so that nothing is lost if the page reloads. It stays on your device, is removed
            once the enquiry is sent, and is cleared when you close the tab.
          </li>
          <li>
            To limit abuse, the server counts the enquiries sent from an IP address over ten minutes.
            The count is held in memory only and is not saved.
          </li>
          <li>
            If you accepted advertising cookies, sending an enquiry is also reported to Google Ads as a
            conversion. Your name, email address and message are not included in that report. A
            marker without personal data is then kept in session storage, so that the same visit is
            not reported twice.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-data",
    title: "How we use your data",
    body: (
      <>
        <p>We use personal data to:</p>
        <ul>
          <li>Reply to enquiries and prepare quotes</li>
          <li>Deliver the services we agree with you</li>
          <li>Improve our website and services</li>
          <li>Send updates about active projects</li>
          <li>Meet legal, tax and accounting obligations</li>
        </ul>
        <p>
          We do not sell your personal data. Marketing emails are sent only where the law permits and,
          where required, with your consent.
        </p>
      </>
    ),
  },
  {
    id: "legal-bases",
    title: "Legal bases (GDPR)",
    body: (
      <>
        <p>If you are in the European Economic Area, we rely on these legal bases:</p>
        <ul>
          <li>
            <strong>Contract.</strong> To answer your requests and carry out the services you ask for.
          </li>
          <li>
            <strong>Legitimate interests.</strong> To run and improve our business, prevent abuse and
            keep our systems secure.
          </li>
          <li>
            <strong>Consent.</strong> For advertising cookies and, where required, for marketing emails.
          </li>
          <li>
            <strong>Legal obligation.</strong> Where we must keep records to comply with the law.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies, analytics and advertising",
    body: (
      <>
        <p>
          We ask before anything optional is switched on. On your first visit a banner offers two
          choices of equal weight: &quot;Essential only&quot; and &quot;Accept&quot;. The site works
          the same either way.
        </p>
        <ul>
          <li>
            <strong>Analytics.</strong> We use Vercel Analytics to see which pages are visited. It does
            not use cookies. We also record a small number of events without personal data, such as an
            enquiry form being started or sent.
          </li>
          <li>
            <strong>Visitor statistics.</strong> Our own Hub counts visits without cookies and without
            storing anything on your device. For each page view it receives the page, the site that
            referred you, campaign details in the link (such as utm tags), the type of device and the
            country. While you stay on a page it receives a short signal every 30 seconds, and on the
            home page how far you scroll. To count a visitor once per day, the Hub makes a one-way code
            from a shortened IP address and your browser details, with a key that changes every day and
            is then deleted: you cannot be recognised across days, and your IP address is never stored.
            These measurements are kept for 400 days.
          </li>
          <li>
            <strong>Advertising.</strong> The Google Ads tag is loaded only after you choose
            &quot;Accept&quot;. Google may then set cookies to measure which ads lead to enquiries. If
            you choose &quot;Essential only&quot;, the tag is not loaded.
          </li>
          <li>
            <strong>Your choice.</strong> Your cookie choice is saved in your browser&apos;s local
            storage so that we do not ask on every visit. You can change it at any time through
            &quot;Cookie settings&quot; in the footer.
          </li>
          <li>
            <strong>Browser storage.</strong> The site keeps these entries on your device and nowhere
            else: in local storage, your cookie choice (&quot;populique-cookie-consent&quot;); in
            session storage, which is emptied when you close the tab, the form drafts
            (&quot;populique-enquiry-draft&quot; and &quot;populique-estimate&quot;) and, only after you
            accepted advertising cookies and sent an enquiry, the marker that it was reported
            (&quot;populique-enquiry-conversion&quot;).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Sharing and processors",
    body: (
      <>
        <p>
          We share data with service providers that help us run the site and the studio. They may
          process data only on our instructions and with appropriate safeguards. For this website they
          are:
        </p>
        <ul>
          <li>Vercel, for hosting, cookieless analytics and our own Hub</li>
          <li>Neon, for the database of our own Hub (Frankfurt, EU)</li>
          <li>Resend, for delivering enquiries by email</li>
          <li>Web3Forms, as a fallback for delivering enquiries</li>
          <li>ntfy, for the push notification that an enquiry has arrived</li>
          <li>Google Ads, only after you accept advertising cookies</li>
        </ul>
        <p>
          During a project we may also use email and file-transfer tools to exchange materials with
          you. We may disclose information if the law requires it, to protect our rights, or in
          connection with a business transfer such as a merger or acquisition.
        </p>
      </>
    ),
  },
  {
    id: "international-transfers",
    title: "International transfers",
    body: (
      <p>
        Some providers may process data outside the Netherlands or the European Economic Area. Where
        that happens, we rely on appropriate safeguards, such as Standard Contractual Clauses or an
        equivalent mechanism, where required.
      </p>
    ),
  },
  {
    id: "retention",
    title: "Retention",
    body: (
      <p>
        We keep personal data only for as long as the purposes above require. Project files and
        correspondence are typically kept for the length of the project and for a reasonable period
        afterwards for support and legal purposes, unless you ask us to delete them sooner and we have
        no overriding obligation to keep them. Cookie-free visitor measurements are deleted after 400
        days.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>Access, correct or delete your personal data</li>
          <li>Restrict or object to certain processing</li>
          <li>Ask for your data in a portable format</li>
          <li>Withdraw consent where processing is based on consent</li>
          <li>Lodge a complaint with your local supervisory authority</li>
        </ul>
        <p>
          To use these rights, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We may
          need to verify your identity before we respond.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We apply reasonable technical and organisational measures to protect personal data. No online
        transmission or storage system is completely secure, and we cannot guarantee absolute security.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Our services are aimed at businesses and professionals. We do not knowingly collect personal
        data from children under 16.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. The &quot;Last updated&quot; date at the top of
        this page shows when it was last revised. Material changes are posted on this page.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Legal"
      title="Privacy policy"
      description="What this website collects, which services process it, and the choices you have."
      lastUpdated="14 December 2026"
    >
      <LegalContents items={sections} />
      {sections.map((section, index) => (
        <LegalSection key={section.id} id={section.id} number={index + 1} title={section.title}>
          {section.body}
        </LegalSection>
      ))}
    </LegalPageShell>
  );
}
