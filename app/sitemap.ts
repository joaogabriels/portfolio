import type { MetadataRoute } from "next";

import { projects, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...projects.map(({ slug }) => `/projetos/${slug}`)].map((path) => ({
    url: new URL(path, site.url).href,
  }));
}
