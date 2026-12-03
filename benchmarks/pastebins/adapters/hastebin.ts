import { expectOk } from "../lib/http"
import { SNIPPET } from "../snippet"
import type { Adapter } from "./types"

// Hastebin's hosted service at Toptal is closed source. The self-hosted entry is haste-server
// 0.2.1, the community fork the comparison page cites. It takes the paste as the request body of
// POST /documents, and the extension in the share link picks the highlighter.

const base = "http://localhost:7777"

export function hastebin(): Adapter {
  return {
    id: "hastebin",
    name: "Hastebin (haste-server fork)",
    storage: "Flat files",
    baseUrl: base,
    readyUrl: `${base}/`,
    async create() {
      const response = await expectOk(
        await fetch(`${base}/documents`, {
          method: "POST",
          headers: { "content-type": "text/plain" },
          body: SNIPPET,
        }),
        "Hastebin create",
      )
      const { key } = (await response.json()) as { key: string }
      return { rawUrl: `${base}/raw/${key}`, pageUrl: `${base}/${key}.ts` }
    },
  }
}
