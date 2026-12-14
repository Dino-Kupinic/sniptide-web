export const changelogPath = "/changelog"
export const releasesRepo = "Dino-Kupinic/sniptide"

export type ReleaseKind = "feature" | "fix" | "internal"

export type ChangelogEntry = {
  version: string
  tag: string
  date: string
  url: string
  kind: ReleaseKind
  title: string

  body: string
  pulls: number[]

  written: boolean

  featured: boolean
}

export type GithubRelease = {
  tag_name: string
  name: string | null
  body: string | null
  html_url: string
  published_at: string | null
  draft: boolean
  prerelease: boolean
}

const notesBlock =
  /<!--\s*sniptide-notes:start((?:\s+[a-z]+="?[a-z-]+"?)*)\s*-->([\s\S]*?)<!--\s*sniptide-notes:end\s*-->/

const sectionKinds: Record<string, ReleaseKind> = {
  features: "feature",
  "bug fixes": "fix",
  performance: "fix",
  reverts: "fix",
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function cleanSubject(line: string) {
  return line
    .replace(/^\s*[*-]\s+/, "")
    .replace(/^\*\*[^*]+:\*\*\s*/, "")
    .replace(/\s*\(\[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)\)/g, "")
    .replace(/\[@([\w-]+)\]\(https:\/\/github\.com\/[\w-]+\)/g, "@$1")
    .replace(/\s*\((?:[A-Z]+-\d+(?:,\s*)?)+\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function pullNumbers(body: string) {
  const numbers = new Set<number>()
  for (const match of body.matchAll(/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/(\d+)/g)) {
    numbers.add(Number(match[1]))
  }
  return [...numbers]
}

function parseAttributes(source: string) {
  const attributes: Record<string, string> = {}
  for (const [, key = "", value = ""] of source.matchAll(/([a-z]+)="?([a-z-]+)"?/g)) {
    attributes[key] = value
  }
  return attributes
}

function isKind(value: string | undefined): value is ReleaseKind {
  return value === "feature" || value === "fix" || value === "internal"
}

function parseWritten(attributes: string, content: string) {
  const kindAttribute = parseAttributes(attributes).kind
  const lines = content.trim().split("\n")
  const headingIndex = lines.findIndex((line) => /^#{1,3}\s+\S/.test(line))
  let title = ""
  if (headingIndex !== -1) {
    title = (lines[headingIndex] ?? "").replace(/^#{1,3}\s+/, "").trim()
    lines.splice(headingIndex, 1)
  }
  let body = lines.join("\n").trim()

  if (!title) {
    const [first = "", ...rest] = body.split(/\n\s*\n/)
    title = first.replace(/\s+/g, " ").trim()
    body = rest.join("\n\n").trim()
  }
  return { kind: isKind(kindAttribute) ? kindAttribute : "feature", title, body }
}

const featuredReleases = new Set(["0.82.0"])

function isFeatured(attributes: string) {
  return parseAttributes(attributes).featured === "true"
}

function parseCommitList(body: string) {
  const items: { kind: ReleaseKind; subject: string }[] = []
  let kind: ReleaseKind = "internal"
  for (const line of body.split("\n")) {
    const heading = line.match(/^#{3}\s+(.+?)\s*$/)?.[1]
    if (heading) {
      kind = sectionKinds[heading.toLowerCase()] ?? "internal"
      continue
    }
    if (/^\s*[*-]\s+/.test(line)) {
      const subject = cleanSubject(line)
      if (subject) items.push({ kind, subject: capitalize(subject) })
    }
  }
  const rank: ReleaseKind[] = ["feature", "fix", "internal"]
  items.sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind))
  const [first, ...rest] = items
  if (!first) return { kind: "internal" as const, title: "Maintenance release", body: "" }
  const extra = rest.filter((item) => item.kind !== "internal" || first.kind === "internal")
  return {
    kind: first.kind,
    title: first.subject,
    body: extra.map((item) => `- ${item.subject}`).join("\n"),
  }
}

export function parseRelease(release: GithubRelease): ChangelogEntry {
  const version = release.tag_name.replace(/^v/, "")
  const raw = (release.body ?? "").replace(/\r\n/g, "\n")
  const block = raw.match(notesBlock)
  const parsed = block ? parseWritten(block[1] ?? "", block[2] ?? "") : parseCommitList(raw)
  return {
    version,
    tag: release.tag_name,
    date: release.published_at ?? "",
    url: release.html_url,
    ...parsed,
    pulls: pullNumbers(raw),
    written: Boolean(block),
    featured: (block ? isFeatured(block[1] ?? "") : false) || featuredReleases.has(version),
  }
}

export function toEntries(releases: GithubRelease[]) {
  return releases
    .filter((release) => !release.draft && !release.prerelease && release.published_at)
    .map(parseRelease)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export type ChangelogUnit =
  | { type: "entry"; entry: ChangelogEntry }
  | { type: "maintenance"; entries: [ChangelogEntry, ...ChangelogEntry[]] }

export function groupEntries(entries: ChangelogEntry[]): ChangelogUnit[] {
  const units: ChangelogUnit[] = []
  for (const entry of entries) {
    const last = units.at(-1)
    if (entry.kind !== "internal") units.push({ type: "entry", entry })
    else if (last?.type === "maintenance") last.entries.push(entry)
    else units.push({ type: "maintenance", entries: [entry] })
  }
  return units
}

export function releaseAnchor(version: string) {
  return `v${version}`
}

export function formatReleaseDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date))
}

export type Announcement = { version: string; title: string; href: string; action: string }

export const announcementStorageKey = "sniptide-announcement-dismissed"

const announcementDays = 14

export function pickAnnouncement(entries: ChangelogEntry[], now = Date.now()): Announcement | null {
  const cutoff = now - announcementDays * 24 * 60 * 60 * 1000
  const entry = entries.find((item) => item.kind === "feature" && item.featured)
  if (!entry || Date.parse(entry.date) < cutoff) return null
  return {
    version: entry.version,
    title: entry.title,
    href: `${changelogPath}#${releaseAnchor(entry.version)}`,
    action: "Read the changelog",
  }
}

const siteAnnouncements = [
  {
    version: "templates-2026-12",
    title: "New templates for agent files, deploys, docs and team plans",
    href: "/templates",
    action: "Browse templates",
    from: "2026-12-07T00:00:00Z",
    until: "2026-12-21T00:00:00Z",
  },
]

export function pickSiteAnnouncement(now = Date.now()): Announcement | null {
  const found = siteAnnouncements.find(
    (item) => Date.parse(item.from) <= now && now < Date.parse(item.until),
  )
  if (!found) return null
  const { from: _from, until: _until, ...announcement } = found
  return announcement
}
