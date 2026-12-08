import { expect, test } from "bun:test"
import { GET as installScript } from "../app/install.sh/route"
import nextConfig from "../next.config"

async function robotsTags(path: string) {
  const rules = (await nextConfig.headers?.()) ?? []
  // Next's `/:path*.md` matches any path ending in .md. The other sources here are literal paths.
  const matches = (source: string) =>
    source === "/:path*.md" ? path.endsWith(".md") : source === path
  return rules
    .filter((rule) => matches(rule.source))
    .flatMap((rule) => rule.headers)
    .filter((header) => header.key === "X-Robots-Tag")
    .map((header) => header.value)
}

test("machine-readable files ask search engines not to index them", async () => {
  for (const path of [
    "/index.md",
    "/pricing.md",
    "/docs/mcp.md",
    "/blog/env-file.md",
    "/blog/feed.json",
    "/blog/rss.xml",
    "/manifest.json",
  ])
    expect(await robotsTags(path)).toEqual(["noindex"])
})

test("pages stay indexable", async () => {
  for (const path of ["/", "/blog", "/blog/env-file", "/pricing", "/llms.txt"])
    expect(await robotsTags(path)).toEqual([])
})

test("the install script redirects with noindex", () => {
  const response = installScript()
  expect(response.status).toBe(307)
  expect(response.headers.get("x-robots-tag")).toBe("noindex")
  expect(response.headers.get("location")).toContain("install.sh")
})

test("preview hosts send noindex on every path", async () => {
  const rules = (await nextConfig.headers?.()) ?? []
  const preview = rules.find((rule) => rule.has?.some((item) => item.type === "host"))
  expect(preview?.source).toBe("/:path*")
  const host = preview?.has?.[0]?.value ?? ""
  expect(new RegExp(`^${host}$`).test("pr-99.sniptide.com")).toBe(true)
  expect(new RegExp(`^${host}$`).test("sniptide.com")).toBe(false)
  expect(preview?.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }])
})
