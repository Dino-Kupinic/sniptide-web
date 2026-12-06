// What the runner needs from each tool: how to reach it, how to prepare an account if it needs
// one, and how to create the benchmark paste through the tool's own API or form.

export interface Paste {
  // The URL a script or agent fetches to get the code back.
  rawUrl: string
  // The share link a person opens.
  pageUrl: string
}

export interface Adapter {
  id: string
  name: string
  // Storage backend used in the benchmark compose setup, shown in the results table for context.
  storage: string
  // A database container the tool needs beside its own, such as Sniptide's PostgreSQL. The runner
  // starts it first and reports its start time and memory apart from the app's, so a tool that
  // embeds SQLite and a tool that runs a database server can be compared part by part.
  database?: { container: string; name: string }
  baseUrl: string
  // The first URL that answers once the tool is ready for requests.
  readyUrl: string
  // Headers the raw read needs, such as PrivateBin's JSON API marker.
  rawHeaders?: Record<string, string>
  // How the raw read differs from the others, shown next to the results.
  rawNote?: string
  setup?: () => Promise<void>
  // Optional client-side prep run before starting the create timer (e.g. CSRF token fetch or
  // client-side payload encryption), so create latency measures the create HTTP request itself.
  prepareCreate?: () => Promise<unknown>
  create: (prepared?: unknown) => Promise<Paste>
}
