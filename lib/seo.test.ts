import { describe, expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { join } from "node:path"

import { metadata as analyticsMetadata } from "@/app/%5Fsite/analytics/page"
import { metadata as aboutMetadata } from "@/app/about/page"
import { metadata as acceptableUseMetadata } from "@/app/acceptable-use/page"
import { metadata as benchmarksMetadata } from "@/app/benchmarks/page"
import { metadata as blogMetadata } from "@/app/blog/page"
import { metadata as brandMetadata } from "@/app/brand/page"
import { metadata as changelogMetadata } from "@/app/changelog/page"
import { metadata as compareMetadata } from "@/app/compare/page"
import { metadata as contactMetadata } from "@/app/contact/page"
import { metadata as homeRouteMetadata } from "@/app/home/page"
import { metadata as impressumMetadata } from "@/app/impressum/page"
import { metadata as rootMetadata } from "@/app/page"
import { metadata as pricingMetadata } from "@/app/pricing/page"
import { metadata as privacyMetadata } from "@/app/privacy/page"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { metadata as templatesMetadata } from "@/app/templates/page"
import { metadata as termsMetadata } from "@/app/terms/page"
import { metadata as visionMetadata } from "@/app/vision/page"
import { logoUrl, siteDescription, sitemapPaths, siteTitle, siteUrl } from "@/lib/site"
import { pageEntries, pageUpdated } from "@/lib/sitemap"

describe("search engine basics", () => {
  test("the home page title and description fit in search results", () => {
    expect(siteTitle.length).toBeLessThanOrEqual(60)
    expect(siteDescription.length).toBeGreaterThanOrEqual(70)
    expect(siteDescription.length).toBeLessThanOrEqual(160)
  })

  test("robots.txt allows crawling and points at the sitemap", () => {
    expect(robots()).toMatchObject({
      rules: { userAgent: "*", allow: "/", disallow: "/cdn-cgi/l/email-protection" },
      sitemap: `${siteUrl}/sitemap.xml`,
    })
  })

  test("the sitemap lists absolute URLs on the site, each once", async () => {
    const urls = (await sitemap()).map((entry) => entry.url)
    expect(urls).toContain(siteUrl)
    expect(urls).toEqual(
      expect.arrayContaining([`${siteUrl}/privacy`, `${siteUrl}/terms`, `${siteUrl}/impressum`]),
    )
    expect(new Set(urls).size).toBe(urls.length)
    for (const url of urls) expect(url.startsWith(siteUrl)).toBe(true)
  })

  test("every sitemap entry has a last-modified date", async () => {
    const entries = await sitemap()
    for (const entry of entries) expect(entry.lastModified).toBeTruthy()
    expect(entries.find((entry) => entry.url === `${siteUrl}/changelog`)?.lastModified).toBe(
      "2026-11-20T09:00:00Z",
    )
  })

  test("every page in the sitemap has a date of its own or one from its content", () => {
    const fromContent = new Set(["/blog", "/templates", "/changelog", "/compare"])
    for (const path of sitemapPaths) {
      if (!fromContent.has(path)) expect(pageUpdated[path]).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    expect(Object.keys(pageUpdated).filter((path) => !sitemapPaths.includes(path))).toEqual([])
  })

  test("the changelog goes without a date only while GitHub can't be reached", () => {
    const [changelog] = pageEntries(["/changelog"], {})
    expect(changelog?.lastModified).toBeUndefined()
  })

  test("organization logo lives on sniptide.com and exists in public/", () => {
    expect(logoUrl.startsWith(siteUrl)).toBe(true)
    const file = join(process.cwd(), "public", new URL(logoUrl).pathname)
    expect(existsSync(file)).toBe(true)
  })

  test("static pages set og:url, twitter summary_large_image, unique descriptions, and clean titles", () => {
    for (const home of [rootMetadata, homeRouteMetadata]) {
      expect(home.openGraph?.url).toBe(siteUrl)
      expect(home.twitter).toMatchObject({ card: "summary_large_image", site: "@sniptide" })
    }

    const pages = [
      ["/about", aboutMetadata],
      ["/acceptable-use", acceptableUseMetadata],
      ["/benchmarks", benchmarksMetadata],
      ["/blog", blogMetadata],
      ["/brand", brandMetadata],
      ["/changelog", changelogMetadata],
      ["/compare", compareMetadata],
      ["/contact", contactMetadata],
      ["/impressum", impressumMetadata],
      ["/pricing", pricingMetadata],
      ["/privacy", privacyMetadata],
      ["/templates", templatesMetadata],
      ["/terms", termsMetadata],
      ["/vision", visionMetadata],
    ] as const

    const descriptions = new Set<string>([siteDescription])
    for (const [path, meta] of pages) {
      expect(typeof meta.title).toBe("string")
      expect(String(meta.title)).not.toContain("Sniptide")
      expect(meta.openGraph?.url).toBe(`${siteUrl}${path}`)
      expect(meta.openGraph?.siteName).toBe("Sniptide")
      expect(meta.twitter).toMatchObject({ card: "summary_large_image", site: "@sniptide" })
      expect(typeof meta.description).toBe("string")
      expect((meta.description as string).length).toBeLessThanOrEqual(160)
      expect(descriptions.has(meta.description as string)).toBe(false)
      descriptions.add(meta.description as string)
    }

    expect(String(analyticsMetadata.title)).not.toContain("Sniptide")
  })
})
