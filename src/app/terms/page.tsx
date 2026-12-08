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

export const metadata: Metadata = staticPageMetadata("terms");

// The substance of these terms is unchanged from the previous version; only the wording,
// spelling and layout were revised. Owner: add commitments here only when they are real.
const sections: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "agreement",
    title: "Agreement",
    body: (
      <>
        <p>
          These terms (&quot;Terms&quot;) apply to your use of <strong>populique.com</strong> and of the
          services offered by Populique (&quot;we&quot;, &quot;us&quot; or &quot;our&quot;). By using the
          website or asking for our services, you agree to these Terms.
        </p>
        <p>
          Work on a specific project is also governed by any written proposal, statement of work or
          contract (&quot;Project Agreement&quot;). If the two conflict, the Project Agreement prevails
          for that project.
        </p>
        <LegalCompanyDetails />
      </>
    ),
  },
  {
    id: "services",
    title: "Services",
    body: (
      <p>
        Populique provides product CGI, 3D modelling, rendering, animation and related visual production
        services for commercial clients. Scope, deliverables, timelines and fees are set out in each
        Project Agreement or written quote accepted by both parties.
      </p>
    ),
  },
  {
    id: "website-use",
    title: "Website use",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Use the website in any unlawful or abusive way</li>
          <li>Try to gain unauthorised access to our systems or data</li>
          <li>Scrape, copy or republish site content, except as permitted by law</li>
          <li>Interfere with the security or performance of the website</li>
        </ul>
        <p>
          Content on this website, including text, visuals, case studies and branding, is owned by
          Populique or its licensors unless stated otherwise. You may not reuse it without prior written
          permission.
        </p>
      </>
    ),
  },
  {
    id: "client-materials",
    title: "Client materials",
    body: (
      <>
        <p>
          You confirm that you hold the rights to any references, CAD files, logos, product designs or
          other materials you provide. You grant us a limited licence to use those materials only to
          carry out the agreed services.
        </p>
        <p>
          You remain responsible for making sure that the visuals you ask for do not infringe third-party
          intellectual property or misrepresent regulated products.
        </p>
      </>
    ),
  },
  {
    id: "payment",
    title: "Quotes, deposits and payment",
    body: (
      <>
        <p>
          Quotes are valid for the period stated in the proposal unless agreed otherwise. We may ask for
          a deposit before production begins. Unless a Project Agreement says otherwise:
        </p>
        <ul>
          <li>Invoices are due within the payment term stated on the invoice</li>
          <li>Late payment may pause work and incur reasonable recovery costs where the law permits</li>
          <li>Prices exclude applicable taxes, which are added where required</li>
        </ul>
      </>
    ),
  },
  {
    id: "revisions",
    title: "Revisions and approvals",
    body: (
      <p>
        Each project includes the number of revision rounds stated in the Project Agreement. Further
        revisions or changes of scope may be billed separately. Your approval of look development, camera
        angles or draft renders may be treated as sign-off for the production stages that follow.
      </p>
    ),
  },
  {
    id: "delivery",
    title: "Delivery and acceptance",
    body: (
      <p>
        Final files are delivered in the formats specified in the Project Agreement. Unless you report a
        material defect within the review period stated in the proposal, the deliverables are deemed
        accepted. We are not responsible for differences in colour or display caused by your hardware,
        browser or third-party platforms.
      </p>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    body: (
      <>
        <p>
          On full payment you receive the usage rights described in the Project Agreement for the final
          delivered assets. Unless agreed otherwise in writing:
        </p>
        <ul>
          <li>Final rendered outputs are licensed for the agreed commercial uses</li>
          <li>We keep ownership of workflows, scene set-ups, shaders and reusable production methods</li>
          <li>
            We may show completed work in our portfolio unless a confidentiality agreement says otherwise
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "confidentiality",
    title: "Confidentiality",
    body: (
      <p>
        We treat non-public client information as confidential and use it only to carry out the services.
        If you need stricter confidentiality terms, please ask for a mutual NDA before sharing sensitive
        materials.
      </p>
    ),
  },
  {
    id: "warranties",
    title: "Warranties and disclaimers",
    body: (
      <>
        <p>
          We provide our services with professional skill and care, in line with industry standards.
          Except as expressly stated in a Project Agreement, the services and the website are provided
          &quot;as is&quot; and we disclaim all implied warranties to the fullest extent permitted by law.
        </p>
        <p>
          Estimates produced by online calculators or other tools on this website are indicative only.
          They are not binding offers until confirmed in writing.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <p>
        To the maximum extent permitted by law, Populique is not liable for indirect, incidental, special,
        consequential or punitive damages, or for lost profits, revenue or data. Our total liability for
        any claim arising out of a project is limited to the fees you paid for that project, unless
        mandatory law requires otherwise.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Termination",
    body: (
      <p>
        Either party may end a project according to the terms in the Project Agreement. If a project is
        cancelled after work has started, you remain responsible for the work carried out and for
        non-recoverable costs up to the date of termination.
      </p>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    body: (
      <p>
        These Terms are governed by the laws of the Netherlands, without regard to conflict-of-law rules.
        Disputes are submitted to the competent courts in the Netherlands, unless mandatory consumer
        protection rules require otherwise.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        For questions about these Terms, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes",
    body: (
      <p>
        We may update these Terms from time to time. Continuing to use the website after changes are
        posted means you accept the revised Terms. Active projects stay subject to the Terms in force
        when the Project Agreement was accepted, unless both parties agree otherwise.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="Legal"
      title="Terms"
      description="The terms that apply when you use this website or work with the studio."
      lastUpdated="16 June 2026"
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
