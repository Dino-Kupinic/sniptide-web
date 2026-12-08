import { encryptPaste } from "../adapters/privatebin-crypto"
import { MARKER, SNIPPET } from "../snippet"

// Creates the benchmark snippet on a hosted service whose links expire or that offers no way to
// keep a link from a person's account, so the hosted run can measure it. Each run creates one
// paste per such service, through the way the service documents for scripts, with the shortest
// expiry that outlasts the run. Services with a durable link keep a fixture in hosted.json
// instead, created by hand.

export type Creator = "dpaste" | "sharenotes" | "ctxt" | "privatebin"
export interface Fixture {
  pageUrl: string
  rawUrl: string
}

const agent = { "user-agent": "sniptide-benchmark (+https://sniptide.com/benchmarks)" }

// dpaste's documented API: a multipart POST to /api/ that answers with the paste's URL.
// An instance can limit its lexers, so a refused TypeScript lexer falls back to generic code.
async function dpaste(base: string): Promise<Fixture> {
  const post = (lexer: string) => {
    const form = new FormData()
    form.set("content", SNIPPET)
    form.set("lexer", lexer)
    form.set("format", "url")
    form.set("expires", "3600")
    return fetch(`${base}/api/`, { method: "POST", body: form, headers: agent })
  }
  let response = await post("typescript")
  if (response.status === 400) response = await post("_code")
  const url = (await response.text()).trim().replace(/^"|"$/g, "")
  if (!response.ok || !url.startsWith("http")) throw new Error(`dpaste answered ${response.status}`)
  return { pageUrl: url, rawUrl: `${url}/raw` }
}

// ShareNotes' documented REST API: a JSON POST that answers with the note's slug and URL.
async function sharenotes(base: string): Promise<Fixture> {
  const response = await fetch(`${base}/api/v1/notes`, {
    method: "POST",
    headers: { ...agent, "content-type": "application/json" },
    body: JSON.stringify({ content: SNIPPET, expiresIn: "1h", title: "retry.ts" }),
  })
  const note = (await response.json()) as { slug?: string; url?: string }
  if (response.status !== 201 || !note.url || !note.slug) {
    throw new Error(`ShareNotes answered ${response.status}`)
  }
  return { pageUrl: note.url, rawUrl: `${base}/${note.slug}/raw` }
}

// ctxt.io asks scripts to create pastes through its hosted MCP server, so this calls its
// create_context tool over MCP's HTTP transport and reads the share URL from the answer.
async function ctxt(base: string): Promise<Fixture> {
  const response = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: {
      ...agent,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "create_context",
        arguments: { content: SNIPPET, ttl: "1h", format: "code", lang: "typescript" },
      },
    }),
  })
  const text = await response.text()
  const url = /https:\/\/ctxt\.io\/3\/[A-Za-z0-9_-]+/.exec(text)?.[0]
  if (!response.ok || !url)
    throw new Error(`ctxt.io answered ${response.status}: ${text.slice(0, 200)}`)
  return { pageUrl: url, rawUrl: `${url}.txt` }
}

// PrivateBin encrypts in the client, so this encrypts as the self-hosted adapter does and posts
// to the instance's JSON API. The key stays in the share link's fragment, and the raw read
// returns ciphertext.
async function privatebin(base: string): Promise<Fixture> {
  const { body, fragment } = await encryptPaste(SNIPPET)
  body.meta.expire = "1hour"
  const response = await fetch(`${base}/`, {
    method: "POST",
    headers: {
      ...agent,
      "x-requested-with": "JSONHttpRequest",
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  })
  const result = (await response.json()) as { status: number; id?: string }
  if (result.status !== 0 || !result.id) throw new Error(`PrivateBin answered ${response.status}`)
  return { pageUrl: `${base}/?${result.id}#${fragment}`, rawUrl: `${base}/?pasteid=${result.id}` }
}

const creators: Record<Creator, (base: string) => Promise<Fixture>> = {
  dpaste,
  sharenotes,
  ctxt,
  privatebin,
}

// Creates the fixture and checks that its raw link returns the snippet (or, for PrivateBin, its
// ciphertext), so a wrong raw URL fails the run instead of measuring an error page. A service that
// refuses automated raw reads, as dpaste.org does, keeps its fixture: the share page is still
// measured, and the report shows the refused status in the raw row.
export async function createFixture(creator: Creator, base: string, rawHeaders = {}) {
  const fixture = await creators[creator](base)
  const raw = await fetch(fixture.rawUrl, { headers: { ...agent, ...rawHeaders } })
  const body = await raw.text()
  if (raw.status === 401 || raw.status === 403 || raw.status === 429) {
    console.log(`  ${creator} refused the raw read with ${raw.status}`)
    return fixture
  }
  if (!raw.ok || (creator !== "privatebin" && !body.includes(MARKER))) {
    throw new Error(
      `${creator} raw link ${fixture.rawUrl} answered ${raw.status} without the snippet`,
    )
  }
  return fixture
}
