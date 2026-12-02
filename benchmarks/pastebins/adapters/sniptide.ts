import { createHash, randomBytes } from "node:crypto"
import { composeExec } from "../lib/docker"
import { expectOk, nextVisitor } from "../lib/http"
import { FILE_NAME, SNIPPET } from "../snippet"
import type { Adapter } from "./types"

// Sniptide needs an account for every paste. The runner signs up through the auth API like the
// web app does, then stores a personal API token directly in the database, because tokens are
// otherwise created from the settings page. Pastes are created through POST /api/v1/pastes.

const base = "http://localhost:3000"
const email = "bench@example.com"

function psql(sql: string) {
  return composeExec("sniptide", "db", ["psql", "-U", "sniptide", "-d", "sniptide", "-tAc", sql])
}

export function sniptide(): Adapter {
  let token = ""
  return {
    id: "sniptide",
    name: "Sniptide",
    baseUrl: base,
    readyUrl: `${base}/api/health`,
    async setup() {
      await expectOk(
        await fetch(`${base}/api/auth/sign-up/email`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: JSON.stringify({ name: "Bench", email, password: randomBytes(16).toString("hex") }),
        }),
        "Sniptide sign-up",
      )
      const userId = (await psql(`select id from "user" where email = '${email}'`)).trim()
      if (!/^[\w-]+$/.test(userId)) throw new Error(`Unexpected Sniptide user id "${userId}"`)
      token = `snpt_${randomBytes(24).toString("hex")}`
      const hash = createHash("sha256").update(token).digest("hex")
      await psql(
        `insert into api_token (owner_id, name, prefix, hash, scopes) values ('${userId}', 'bench', '${token.slice(0, 11)}', '${hash}', '{read,write}')`,
      )
    },
    async create() {
      const response = await expectOk(
        await fetch(`${base}/api/v1/pastes`, {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "content-type": "application/json",
            ...nextVisitor(),
          },
          body: JSON.stringify({
            title: FILE_NAME,
            visibility: "unlisted",
            files: [{ name: FILE_NAME, content: SNIPPET }],
          }),
        }),
        "Sniptide create",
      )
      const { paste } = (await response.json()) as { paste: { slug: string } }
      return { rawUrl: `${base}/${paste.slug}/raw`, pageUrl: `${base}/${paste.slug}` }
    },
  }
}
