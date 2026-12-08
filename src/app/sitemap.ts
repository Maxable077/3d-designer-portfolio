import type { MetadataRoute } from "next";
import { getRoute, sitemapRoutes } from "@/data/navigation";
import { projects } from "@/data/projects";
import { WEBSITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Dates are set by hand in src/data/navigation.ts, so the sitemap only
  // changes when the content does (never new Date()).
  const pages: MetadataRoute.Sitemap = sitemapRoutes().map((route) => ({
    url: `${WEBSITE_URL}${route.path === "/" ? "" : route.path}`,
    lastModified: route.lastModified,
    priority: route.priority,
  }));

  // Case pages have no date of their own: they follow the work page.
  const workModified = getRoute("work").lastModified;
  const cases: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${WEBSITE_URL}/work/${project.slug}`,
    lastModified: workModified,
    priority: 0.7,
  }));

  return [...pages, ...cases];
}
