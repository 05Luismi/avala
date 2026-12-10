import type { MetadataRoute } from "next"
import { COURSES } from "@/lib/data"
import { CONTENT_UPDATED, PUBLIC_PAGES, absoluteUrl, coursePath } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PUBLIC_PAGES.map((p) => ({
      url: absoluteUrl(p.path),
      lastModified: CONTENT_UPDATED,
      changeFrequency: p.path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: p.path === "/" ? 1 : 0.6,
    })),
    ...COURSES.map((c) => ({
      url: absoluteUrl(coursePath(c.slug)),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ]
}
