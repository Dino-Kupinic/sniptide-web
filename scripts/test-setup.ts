import { plugin } from "bun"
import { createMdxPlugin } from "fumadocs-mdx/bun"

await plugin(
  createMdxPlugin({ macro: { include: ["lib/blog-source.ts", "lib/template-source.ts"] } }),
)

if (process.env.NODE_ENV === "test") {
  const { mock } = await import("bun:test")
  await mock.module("@/lib/changelog-source", () => ({
    getChangelog: async () => [{ date: "2026-11-20T09:00:00Z" }],
    getAnnouncement: async () => null,
  }))
}
