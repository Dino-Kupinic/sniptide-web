import { expectOk, nextVisitor } from "../lib/http"
import { SNIPPET } from "../snippet"
import { encryptPaste } from "./privatebin-crypto"
import type { Adapter } from "./types"

// PrivateBin pastes need no account. The client encrypts and posts JSON to /, and reads the
// ciphertext back from /?pasteid=<id>; both need the X-Requested-With header that marks the JSON
// API. Its raw read therefore returns ciphertext, and decryption happens in the browser.

const base = "http://localhost:8081"
const json = { "x-requested-with": "JSONHttpRequest" }

export function privatebin(): Adapter {
  return {
    id: "privatebin",
    name: "PrivateBin",
    baseUrl: base,
    readyUrl: `${base}/`,
    rawHeaders: json,
    rawNote: "Returns the encrypted paste as JSON, which the reader decrypts itself.",
    async create() {
      const { body, fragment } = await encryptPaste(SNIPPET)
      const response = await expectOk(
        await fetch(`${base}/`, {
          method: "POST",
          headers: { ...json, "content-type": "application/json", ...nextVisitor() },
          body: JSON.stringify(body),
        }),
        "PrivateBin create",
      )
      const result = (await response.json()) as { status: number; id?: string; message?: string }
      if (result.status !== 0 || !result.id) {
        throw new Error(`PrivateBin create refused: ${result.message ?? JSON.stringify(result)}`)
      }
      return {
        rawUrl: `${base}/?pasteid=${result.id}`,
        pageUrl: `${base}/?${result.id}#${fragment}`,
      }
    },
  }
}
