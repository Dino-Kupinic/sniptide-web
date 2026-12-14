import type { MetadataRoute } from "next"

import { siteUrl } from "./site"

export const pageUpdated: Record<string, string> = {
  "/": "2026-11-24",
  "/about": "2026-10-28",
  "/benchmarks": "2026-12-13",
  "/acceptable-use": "2026-11-24",
  "/brand": "2026-11-05",
  "/contact": "2026-10-28",
  "/impressum": "2026-11-15",
  "/pricing": "2026-11-25",
  "/privacy": "2026-11-15",
  "/terms": "2026-11-24",
  "/vision": "2026-11-24",
}

type SitemapDates = {
  blog?: string
  templates?: string
  changelog?: string

  compare?: string
}

export function pageEntries(paths: string[], dates: SitemapDates): MetadataRoute.Sitemap {
  const known: Record<string, string | undefined> = {
    ...pageUpdated,
    "/blog": dates.blog,
    "/templates": dates.templates,
    "/changelog": dates.changelog,
    "/compare": dates.compare,
  }
  return paths.map((path) => ({
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
    lastModified: known[path],
  }))
}
