import { CookieJar, expectOk } from "../lib/http"
import { FILE_NAME, SNIPPET } from "../snippet"
import type { Adapter } from "./types"

// Opengist needs an account to create a gist, and its web form is the path every release
// supports, so the runner registers the first user and posts the create form with the session
// cookie and CSRF token, as a browser does. Raw files are served from the gist's git tree.

const base = "http://localhost:6157"

function csrf(html: string) {
  const token = /name="_csrf"\s+value="([^"]+)"/.exec(html)?.[1]
  if (!token) throw new Error("Opengist page has no CSRF token")
  return token
}

export function opengist(): Adapter {
  const jar = new CookieJar()
  return {
    id: "opengist",
    name: "Opengist",
    storage: "SQLite + Git",
    baseUrl: base,
    readyUrl: `${base}/`,
    async setup() {
      // Newer releases moved the auth pages under /-/.
      let path = "/-/register"
      let page = await jar.fetch(`${base}${path}`)
      if (page.status === 404) {
        path = "/register"
        page = await jar.fetch(`${base}${path}`)
      }
      const form = new URLSearchParams({
        username: "bench",
        password: crypto.randomUUID(),
        _csrf: csrf(await (await expectOk(page, "Opengist register page")).text()),
      })
      const response = await jar.fetch(`${base}${path}`, { method: "POST", body: form })
      if (response.status !== 302) {
        throw new Error(`Opengist register answered ${response.status}: ${await response.text()}`)
      }
    },
    async prepareCreate() {
      const home = await expectOk(await jar.fetch(`${base}/`), "Opengist home")
      return csrf(await home.text())
    },
    async create(prepared) {
      const token =
        typeof prepared === "string"
          ? prepared
          : csrf(await (await expectOk(await jar.fetch(`${base}/`), "Opengist home")).text())
      const form = new URLSearchParams({
        _csrf: token,
        title: FILE_NAME,
        description: "",
        private: "1",
        name: FILE_NAME,
        content: SNIPPET,
      })
      const response = await jar.fetch(`${base}/`, { method: "POST", body: form })
      const location = response.headers.get("location")
      if (response.status !== 302 || !location || !/^\/bench\/[\w-]+$/.test(location)) {
        throw new Error(`Opengist create answered ${response.status} ${location ?? ""}`)
      }
      return { rawUrl: `${base}${location}/raw/HEAD/${FILE_NAME}`, pageUrl: `${base}${location}` }
    },
  }
}
