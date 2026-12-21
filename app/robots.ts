import type { MetadataRoute } from "next";

import { site } from "@/content/site";

// A regra geral vale também para os robôs de busca e de treinamento das IAs.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", site.url).href };
}
