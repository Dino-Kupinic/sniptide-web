import { createMDX } from "fumadocs-mdx/next"
import type { NextConfig } from "next"

import { documentation } from "./lib/agent-docs"
import { appUrl } from "./lib/links"
import { posthogAssetsHost, posthogHost, posthogProxyPath } from "./lib/posthog"

// App pages: sniptide.com sends people to app.sniptide.com for these.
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

// Markdown twins, feeds, JSON data endpoints and the web app manifest. app/install.sh/route.ts
// and app/templates/[name]/raw/[...path]/route.ts set the header on their own responses.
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
  // Self-contained server for the Docker image (.next/standalone).
  output: "standalone",
  poweredByHeader: false,
  // This site's own assets live under /_site, so /_next/* is free for the app's share pages
  // proxied below.
  assetPrefix: "/_site",
  // @sniptide/ui ships TypeScript source.
  transpilePackages: ["@sniptide/ui"],
  // PostHog's API paths end in a slash; redirecting them would break ingestion.
  skipTrailingSlashRedirect: true,
  // The template pages read their files from content/templates when the site builds. Tracing them
  // into the standalone server keeps them readable if a page is ever rendered at run time.
  outputFileTracingIncludes: { "/templates/**": ["./content/templates/**/*"] },

  async redirects() {
    return [
      { source: "/docs", destination: documentation.home.url, permanent: true },
      { source: "/docs/mcp", destination: documentation.mcp.url, permanent: true },
      { source: "/docs/auth", destination: documentation.oauth.url, permanent: true },
      // The Cursor MCP post became a section of the Claude Code MCP post.
      {
        source: "/blog/add-mcp-server-cursor",
        destination: "/blog/add-mcp-server-claude-code#the-same-server-in-cursor",
        permanent: true,
      },
      {
        source: "/blog/add-mcp-server-cursor.md",
        destination: "/blog/add-mcp-server-claude-code.md",
        permanent: true,
      },
      // The Docker Compose post was retired; its precedence rule lives in the .env post.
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
      // The app draws template logos as CSS masks in its own text color, and a mask from another
      // origin loads only with CORS.
      ...["/logos/:file*", "/templates/icons/:file*"].map((source) => ({
        source,
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      })),
      // Per-pull-request previews (pr-<number>.sniptide.com) are for reviewers. Every response from
      // one asks search engines to keep it out. The host is read per request, so the production
      // image is unaffected.
      {
        source: "/:path*",
        has: [{ type: "host", value: "pr-.*" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      // Files for agents and tools stay reachable, and search engines leave them out of results.
      // Their HTML pages are the ones to index.
      ...machineFiles.map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
    ]
  },

  async rewrites() {
    return {
      // PostHog, proxied so ad blockers don't drop events (lib/posthog.ts).
      beforeFiles: [
        // A post's Markdown twin (/blog/<slug>.md), served by app/blog/md/[slug]/route.ts.
        { source: "/blog/:slug([a-z0-9-]+)\\.md", destination: "/blog/md/:slug" },
        // A template's Markdown twin and its files as JSON (app/templates/md and app/templates/json).
        { source: "/templates/:name([a-z0-9-]+)\\.md", destination: "/templates/md/:name" },
        { source: "/templates/:name([a-z0-9-]+)\\.json", destination: "/templates/json/:name" },
        // Every template as JSON, which the app's dashboard lists (app/templates/json/route.ts).
        { source: "/templates.json", destination: "/templates/json" },
        // A comparison page's Markdown twin and the public data file behind every comparison page
        // (app/compare/md and app/compare/json).
        { source: "/compare/competitors.json", destination: "/compare/json" },
        { source: "/compare/:slug([a-z0-9-]+)\\.md", destination: "/compare/md/:slug" },
        {
          source: `${posthogProxyPath}/static/:path*`,
          destination: `${posthogAssetsHost(posthogHost)}/static/:path*`,
        },
        { source: `${posthogProxyPath}/:path*`, destination: `${posthogHost}/:path*` },
      ],
      // Everything without a page here is a share link (sniptide.com/k7Qe2x, /k7Qe2x/raw,
      // /k7Qe2x/reveal) or one of its assets: the app serves it, while the address bar keeps
      // sniptide.com. proxy.ts answers non-POST, preview-bot, and cross-site requests on
      // /<slug>/reveal before this rewrite runs.
      fallback: [{ source: "/:path*", destination: `${appUrl}/:path*` }],
    }
  },
}

// fumadocs-mdx compiles the posts in content/blog (lib/blog-source.ts).
export default createMDX()(nextConfig)
