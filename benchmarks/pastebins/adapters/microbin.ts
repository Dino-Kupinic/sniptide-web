import { SNIPPET } from "../snippet"
import type { Adapter } from "./types"

// MicroBin takes pastes without an account through the multipart form on its home page, and
// redirects to the new paste. Its highlighter has no server-side TypeScript grammar, so the paste
// uses "auto", the client-side highlighter.

const base = "http://localhost:8082"

export function microbin(): Adapter {
  return {
    id: "microbin",
    name: "MicroBin",
    storage: "JSON file",
    baseUrl: base,
    readyUrl: `${base}/`,
    async create() {
      const form = new FormData()
      form.set("content", SNIPPET)
      form.set("expiration", "1week")
      form.set("burn_after", "0")
      form.set("privacy", "unlisted")
      form.set("syntax_highlight", "auto")
      const response = await fetch(`${base}/upload`, {
        method: "POST",
        body: form,
        redirect: "manual",
      })
      const slug = /\/upload\/([^/?#]+)$/.exec(response.headers.get("location") ?? "")?.[1]
      if (response.status !== 302 || !slug) {
        throw new Error(`MicroBin create answered ${response.status}: ${await response.text()}`)
      }
      return { rawUrl: `${base}/raw/${slug}`, pageUrl: `${base}/upload/${slug}` }
    },
  }
}
