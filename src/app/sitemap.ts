import type { MetadataRoute } from "next";
import { locales, localePath } from "@/i18n/config";
import { getProjects } from "@/lib/projects";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/projetos", ...getProjects("pt").map((p) => `/projetos/${p.slug}`)];
  return pages.map((path) => ({
    url: site.url + localePath("pt", path),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l === "pt" ? "pt-BR" : l, site.url + localePath(l, path)])),
    },
  }));
}
