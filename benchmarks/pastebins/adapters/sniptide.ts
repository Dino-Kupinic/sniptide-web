import { createHash, randomBytes } from "node:crypto"
import { composeExec } from "../lib/docker"
import { expectOk, nextVisitor } from "../lib/http"
import { FILE_NAME, SNIPPET } from "../snippet"
import type { Adapter } from "./types"

// Sniptide needs an account for every paste. The runner signs up through the auth API like the
// web app does, then stores a personal API token directly in the database, because tokens are
// otherwise created from the settings page. Pastes are created through POST /api/v1/pastes.
//
// Each account may create 30 pastes an hour, so the runner spreads its creates over several
// accounts, as pastes from several people would be. The limit check still runs on every create.

const base = "http://localhost:3000"
const ACCOUNTS = 8

function psql(sql: string) {
  return composeExec("sniptide", "db", ["psql", "-U", "sniptide", "-d", "sniptide", "-tAc", sql])
}

export function sniptide(): Adapter {
  const tokens: string[] = []
  let next = 0
  return {
    id: "sniptide",
    name: "Sniptide",
    storage: "PostgreSQL 18",
    database: { container: "db", name: "PostgreSQL" },
    baseUrl: base,
    readyUrl: `${base}/api/health`,
    async setup() {
      for (let i = 0; i < ACCOUNTS; i++) {
        const email = `bench${i}@example.com`
        await expectOk(
          await fetch(`${base}/api/auth/sign-up/email`, {
            method: "POST",
            headers: { "content-type": "application/json", origin: base, ...nextVisitor() },
            body: JSON.stringify({
              name: "Bench",
              email,
              password: randomBytes(16).toString("hex"),
            }),
          }),
          "Sniptide sign-up",
        )
        const userId = (await psql(`select id from "user" where email = '${email}'`)).trim()
        if (!/^[\w-]+$/.test(userId)) throw new Error(`Unexpected Sniptide user id "${userId}"`)
        const token = `snpt_${randomBytes(24).toString("hex")}`
        const hash = createHash("sha256").update(token).digest("hex")
        await psql(
          `insert into api_token (owner_id, name, prefix, hash, scopes) values ('${userId}', 'bench', '${token.slice(0, 11)}', '${hash}', '{read,write}')`,
        )
        tokens.push(token)
      }
    },
    async create() {
      const response = await expectOk(
        await fetch(`${base}/api/v1/pastes`, {
          method: "POST",
          headers: {
            authorization: `Bearer ${tokens[next++ % tokens.length]}`,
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
