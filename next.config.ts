import { createMDX } from "fumadocs-mdx/next"
import type { NextConfig } from "next"

import { documentation } from "./lib/agent-docs"
import { appUrl } from "./lib/links"
import { posthogAssetsHost, posthogHost, posthogProxyPath } from "./lib/posthog"

const appPages = [
  "sign-in",
  "sign-up",
  "dashboard",
  "new",
  "pastes",
  "settings",
  "shared",
  "starred",
  "trash",
  "collections",
].join("|")

const machineFiles = [
  "/:path*.md",
  "/blog/atom.xml",
  "/blog/feed.json",
  "/blog/rss.xml",
  "/blog/md/:slug",
  "/compare/competitors.json",
  "/compare/json",
  "/compare/md/:slug",
  "/templates.json",
  "/templates/:name([a-z0-9-]+)\\.json",
  "/templates/json",
  "/templates/json/:name",
  "/templates/md/:name",
  "/manifest.json",
]

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,

  assetPrefix: "/_site",

  transpilePackages: ["@sniptide/ui"],

  skipTrailingSlashRedirect: true,

  outputFileTracingIncludes: { "/templates/**": ["./content/templates/**/*"] },

  async redirects() {
    return [
      { source: "/docs", destination: documentation.home.url, permanent: true },
      { source: "/docs/mcp", destination: documentation.mcp.url, permanent: true },
      { source: "/docs/auth", destination: documentation.oauth.url, permanent: true },

      ...["add-mcp-server-claude-code", "add-mcp-server-cursor"].flatMap((slug) => [
        { source: `/blog/${slug}`, destination: documentation.mcp.url, permanent: true },
        { source: `/blog/${slug}.md`, destination: documentation.mcp.url, permanent: true },
      ]),
      ...["", ".md"].map((suffix) => ({
        source: `/blog/claude-code-skills${suffix}`,
        destination: "/templates/claude-code-skill",
        permanent: true,
      })),
      ...["", ".md"].map((suffix) => ({
        source: `/blog/share-links${suffix}`,
        destination: documentation.security.url,
        permanent: true,
      })),

      {
        source: "/blog/docker-compose-env-file",
        destination: "/blog/env-file#a-value-your-shell-already-set",
        permanent: true,
      },
      {
        source: "/blog/docker-compose-env-file.md",
        destination: "/blog/env-file.md",
        permanent: true,
      },
      {
        source: `/:page(${appPages})/:rest*`,
        destination: `${appUrl}/:page/:rest*`,
        permanent: true,
      },
      { source: "/api/auth/:rest*", destination: `${appUrl}/api/auth/:rest*`, permanent: true },
    ]
  },

  async headers() {
    return [
      ...["/logos/:file*", "/templates/icons/:file*"].map((source) => ({
        source,
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      })),

      {
        source: "/:path*",
        has: [{ type: "host", value: "pr-.*" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },

      ...machineFiles.map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
    ]
  },

  async rewrites() {
    return {
      beforeFiles: [
        { source: "/blog/:slug([a-z0-9-]+)\\.md", destination: "/blog/md/:slug" },

        { source: "/templates/:name([a-z0-9-]+)\\.md", destination: "/templates/md/:name" },
        { source: "/templates/:name([a-z0-9-]+)\\.json", destination: "/templates/json/:name" },

        { source: "/templates.json", destination: "/templates/json" },

        { source: "/compare/competitors.json", destination: "/compare/json" },
        { source: "/compare/:slug([a-z0-9-]+)\\.md", destination: "/compare/md/:slug" },
        {
          source: `${posthogProxyPath}/static/:path*`,
          destination: `${posthogAssetsHost(posthogHost)}/static/:path*`,
        },
        { source: `${posthogProxyPath}/:path*`, destination: `${posthogHost}/:path*` },
      ],

      fallback: [{ source: "/:path*", destination: `${appUrl}/:path*` }],
    }
  },
}

export default createMDX()(nextConfig)
