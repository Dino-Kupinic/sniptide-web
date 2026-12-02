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
  baseUrl: string
  // The first URL that answers once the tool is ready for requests.
  readyUrl: string
  // Headers the raw read needs, such as PrivateBin's JSON API marker.
  rawHeaders?: Record<string, string>
  // How the raw read differs from the others, shown next to the results.
  rawNote?: string
  setup?: () => Promise<void>
  create: () => Promise<Paste>
}
