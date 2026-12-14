const CLIENT_IP = "x-sniptide-client-ip"
const PROXY_SECRET = "x-sniptide-proxy-secret"
const FORWARDED_FOR = "x-forwarded-for"

const REDIRECTED_SECTIONS = new Set([
  "sign-in",
  "sign-up",
  "dashboard",
  "new",
  "pastes",
  "settings",
  "shared",
  "starred",
  "trash",
  "collections",
])

const PREVIEW_BOT = new RegExp(
  [
    "applebot",
    "bingpreview",
    "bitlybot",
    "discordbot",
    "embedly",
    "facebookcatalog",
    "facebookexternalhit",
    "facebot",
    "google-pagerenderer",
    "iframely",
    "linkedinbot",
    "micromessenger",
    "pinterestbot",
    "quora link preview",
    "redditbot",
    "skypeuripreview",
    "slack-imgproxy",
    "slackbot",
    "telegrambot",
    "tumblr",
    "twitterbot",
    "vkshare",
    "whatsapp",
  ].join("|"),
  "i",
)

function envValue(name: string) {
  const value = process.env[name]
  return value ? value : undefined
}

function configuredIpHeader() {
  return envValue("CLIENT_IP_HEADER")?.trim() || FORWARDED_FOR
}

export function visitorAddress(headers: Headers, headerName = configuredIpHeader()) {
  const name = headerName.trim().toLowerCase()
  if (name === CLIENT_IP || name === PROXY_SECRET) return null

  const raw = headers.get(name)
  if (raw === null) return null
  if (name === FORWARDED_FOR) {
    const hops = raw
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean)
    return hops.at(-1) ?? null
  }
  const address = raw.trim()
  return address || null
}

export function headersForUpstream(headers: Headers) {
  const upstream = new Headers(headers)
  upstream.delete(CLIENT_IP)
  upstream.delete(PROXY_SECRET)

  const secret = envValue("SHARE_PROXY_SECRET")
  const address = visitorAddress(headers)
  if (secret && address) {
    upstream.set(CLIENT_IP, address)
    upstream.set(PROXY_SECRET, secret)
  }
  return upstream
}

export function isPreviewBot(headers: Headers) {
  const agent = headers.get("user-agent")
  return agent !== null && PREVIEW_BOT.test(agent)
}

export type RevealBlock = { status: 403 } | { status: 405 }

export function revealBlock(
  pathname: string,
  method: string,
  headers: Headers,
): RevealBlock | null {
  if (!revealSlug(pathname)) return null
  if (isPreviewBot(headers)) return { status: 403 }
  if (method === "POST" && headers.get("sec-fetch-site")?.trim().toLowerCase() === "cross-site") {
    return { status: 403 }
  }
  if (method !== "POST") return { status: 405 }
  return null
}

function revealSlug(pathname: string) {
  const match = /^\/((?:@|%40)[^/]+\/[^/]+|[^/]+)\/reveal\/?$/i.exec(pathname)
  const slug = match?.[1]
  if (!slug || REDIRECTED_SECTIONS.has(slug.toLowerCase())) return null
  return slug
}
