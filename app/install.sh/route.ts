import { installScriptUrl } from "@/lib/links"

export const dynamic = "force-dynamic"

export function GET() {
  return new Response(null, {
    status: 307,
    headers: { Location: installScriptUrl, "X-Robots-Tag": "noindex" },
  })
}
