import { installScriptUrl } from "@/lib/links"

// `curl -fsSL https://sniptide.com/install.sh | sh` follows this to the self-host installer in the
// app repo. The redirect is temporary so the script's location can change. It is a route rather
// than a next.config.ts redirect because a config redirect cannot carry the noindex header
// that keeps the installer out of search results.
export const dynamic = "force-dynamic"

export function GET() {
  return new Response(null, {
    status: 307,
    headers: { Location: installScriptUrl, "X-Robots-Tag": "noindex" },
  })
}
