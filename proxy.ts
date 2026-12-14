import { type NextRequest, NextResponse } from "next/server"

import { isAiAgent, prefersMarkdown } from "@/lib/accept"
import { agentDocuments, markdownPath, renderMarkdown } from "@/lib/agent-docs"
import { headersForUpstream, type RevealBlock, revealBlock } from "@/lib/share-proxy"
import { appBase, siteUrl } from "@/lib/site"

export function proxy(request: NextRequest) {
  const doc = agentDocuments.find((item) => item.path === request.nextUrl.pathname)
  if (doc && (request.method === "GET" || request.method === "HEAD")) {
    const serveMarkdown =
      prefersMarkdown(request.headers.get("accept")) ||
      isAiAgent(request.headers.get("user-agent")) ||
      request.nextUrl.searchParams.get("mode") === "agent"
    const links = `<${siteUrl}${markdownPath(doc.path)}>; rel="alternate"; type="text/markdown", <${siteUrl}/.well-known/ard.json>; rel="ard", <${siteUrl}/.well-known/api-catalog>; rel="api-catalog", <${siteUrl}/sitemap.xml>; rel="sitemap", <${appBase}/api/openapi.json>; rel="service-desc"; type="application/json"`
    const response = serveMarkdown
      ? new NextResponse(request.method === "HEAD" ? null : renderMarkdown(doc), {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        })
      : NextResponse.next({ request: { headers: headersForUpstream(request.headers) } })
    if (!serveMarkdown) response.headers.set("Cache-Control", "private, no-store")
    response.headers.set("Vary", "Accept, User-Agent")

    response.headers.set(
      "Link",
      serveMarkdown ? `<${doc.canonicalUrl}>; rel="canonical", ${links}` : links,
    )
    return response
  }

  const blocked = revealBlock(request.nextUrl.pathname, request.method, request.headers)
  if (blocked) return revealResponse(blocked)

  return NextResponse.next({
    request: { headers: headersForUpstream(request.headers) },
  })
}

function revealResponse(blocked: RevealBlock) {
  const headers = new Headers({ "cache-control": "private, no-store" })
  if (blocked.status === 405) headers.set("allow", "POST")
  return new NextResponse(null, { status: blocked.status, headers })
}

export const config = {
  matcher: ["/((?!_site/).*)"],
}
