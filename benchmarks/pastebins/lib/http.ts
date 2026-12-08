// HTTP helpers shared by the adapters: a timed request, a minimal cookie jar for tools that only
// accept form posts from a signed-in session, and a source of simulated visitor addresses.

export interface Timed {
  ms: number
  status: number
  bytes: number
}

// Times one request from send until the whole body has arrived.
export async function timedFetch(url: string, init?: RequestInit): Promise<Timed> {
  const start = performance.now()
  const response = await fetch(url, { redirect: "manual", ...init })
  const body = await response.arrayBuffer()
  return { ms: performance.now() - start, status: response.status, bytes: body.byteLength }
}

// Every simulated visitor gets its own address in 10.0.0.0/8, sent as X-Forwarded-For. Each tool
// that limits requests per visitor is configured to trust that header (see the README), so the
// limits behave as they would with real traffic from many people instead of refusing one client.
let visitor = 0
export function nextVisitor(): Record<string, string> {
  visitor = (visitor + 1) % 16_000_000
  const a = (visitor >> 16) & 255
  const b = (visitor >> 8) & 255
  const c = visitor & 255
  return { "x-forwarded-for": `10.${a}.${b}.${c}` }
}

export class CookieJar {
  private cookies = new Map<string, string>()

  store(response: Response) {
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(";")
      const index = pair?.indexOf("=") ?? -1
      if (pair && index > 0) this.cookies.set(pair.slice(0, index).trim(), pair.slice(index + 1))
    }
  }

  header() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ")
  }

  async fetch(url: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers)
    if (this.cookies.size > 0) headers.set("cookie", this.header())
    const response = await fetch(url, { redirect: "manual", ...init, headers })
    this.store(response)
    return response
  }
}

export async function expectOk(response: Response, what: string) {
  if (response.status >= 400) {
    const text = await response.text().catch(() => "")
    throw new Error(`${what} failed with ${response.status}: ${text.slice(0, 300)}`)
  }
  return response
}

export async function waitForHttp(url: string, timeoutMs: number) {
  const start = performance.now()
  while (performance.now() - start < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: "manual" })
      await response.arrayBuffer()
      if (response.status < 500) return performance.now() - start
    } catch {
      // Not listening yet.
    }
    await Bun.sleep(100)
  }
  throw new Error(`${url} did not answer within ${timeoutMs} ms`)
}
