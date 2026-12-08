import Link from "next/link";
import { SmartImage } from "@/components/media/SmartImage";
import { SIZES } from "@/components/media/sizes";
import { Header } from "@/components/shell/Header";
import { TextLink } from "@/components/ui/TextLink";
import { bookingCta, getRoute, headerNav, MAIN_CTA, type SiteRoute } from "@/data/navigation";
import { projectsInOrder } from "@/data/projects";
import { studio } from "@/data/studio";
import { CONTACT_EMAIL } from "@/lib/site";
import { ASPECT_CLASS, cn } from "@/lib/utils";

function toLink(route: SiteRoute) {
  return { id: route.id, label: route.label, href: route.path };
}

/**
 * Server part of the header: reads the site map and the studies, renders the
 * images of the Work panel on the server and hands everything to the client bar.
 */
export function Navbar() {
  const links = headerNav().map(toLink);
  const menuLinks = [...links, toLink(getRoute("contact"))];
  const studies = projectsInOrder().slice(0, 3);

  const workPanel = (
    <>
      <ul className="grid grid-cols-[repeat(3,13.75rem)] gap-4">
        {studies.map((project) => (
          <li key={project.slug}>
            <Link href={`/work/${project.slug}`} className="link-line-group block">
              <span
                className={cn(
                  "relative block overflow-hidden rounded-image bg-surface-2",
                  ASPECT_CLASS["4/3"],
                )}
              >
                {/* Decorative here: the title right below names the study. */}
                <SmartImage
                  src={project.hero.src}
                  alt=""
                  sizes={SIZES.thumb}
                  fill
                  className="object-cover"
                />
              </span>
              <span className="type-h4 mt-3 block">
                <span className="link-line">{project.title}</span>
              </span>
              <span className="type-small block text-fg-muted">{project.industry}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t border-hairline pt-2">
        <TextLink href="/work" arrow className="type-small">
          All work
        </TextLink>
      </div>
    </>
  );

  return (
    <Header
      links={links}
      menuLinks={menuLinks}
      cta={MAIN_CTA}
      contact={{
        email: CONTACT_EMAIL,
        bookingHref: bookingCta()?.href ?? null,
        instagram: studio.social.instagram,
        linkedin: studio.social.linkedin,
      }}
      workPanel={workPanel}
    />
  );
}
