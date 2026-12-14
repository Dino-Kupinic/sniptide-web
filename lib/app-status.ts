import { unstable_cache } from "next/cache"

import { app } from "./links"

export type AppStatus = "operational" | "degraded" | "outage" | "maintenance"

export type StatusReport = {
  status: AppStatus | null

  url: string | null
}

export function statusPageUrl(): string | null {
  const value = process.env.STATUS_PAGE_URL?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== "https:" && url.protocol !== "http:") return null
    return url.href.replace(/\/+$/, "")
  } catch {
    return null
  }
}

export function parseBetterStackState(data: unknown): AppStatus | null {
  if (typeof data !== "object" || data === null || !("data" in data)) return null
  const page = data.data
  if (typeof page !== "object" || page === null || !("attributes" in page)) return null
  const attributes = page.attributes
  if (typeof attributes !== "object" || attributes === null) return null
  const state = "aggregate_state" in attributes ? attributes.aggregate_state : undefined
  switch (state) {
    case "operational":
      return "operational"
    case "degraded":
      return "degraded"
    case "downtime":
      return "outage"
    case "maintenance":
      return "maintenance"
    default:
      return null
  }
}

async function fetchJson(url: string): Promise<{ ok: boolean; data: unknown }> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
    headers: { Accept: "application/json" },
  })
  const data: unknown = await response.json().catch(() => null)
  return { ok: response.ok, data }
}

async function healthStatus(): Promise<AppStatus> {
  const { ok, data } = await fetchJson(app("/api/health"))
  const healthy = typeof data === "object" && data !== null && "ok" in data && data.ok === true
  return ok && healthy ? "operational" : "outage"
}

async function betterStackStatus(pageUrl: string): Promise<AppStatus | null> {
  try {
    const { ok, data } = await fetchJson(`${pageUrl}/index.json`)
    return ok ? parseBetterStackState(data) : null
  } catch {
    return null
  }
}

const cachedStatus = unstable_cache(
  async (pageUrl: string | null): Promise<AppStatus> => {
    const fromPage = pageUrl ? await betterStackStatus(pageUrl) : null
    return fromPage ?? (await healthStatus())
  },
  ["app-status"],
  { revalidate: 60 },
)

export async function getStatusReport(): Promise<StatusReport> {
  const url = statusPageUrl()
  try {
    return { status: await cachedStatus(url), url }
  } catch {
    return { status: null, url }
  }
}
