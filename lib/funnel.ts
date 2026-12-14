const scrollMilestones = [25, 50, 75, 100] as const

export function scrollPercent(scrollTop: number, viewportHeight: number, pageHeight: number) {
  const scrollable = pageHeight - viewportHeight
  if (scrollable <= 0) return 100
  return Math.min(100, Math.max(0, Math.round((scrollTop / scrollable) * 100)))
}

export function newMilestones(percent: number, reported: ReadonlySet<number>) {
  return scrollMilestones.filter((milestone) => percent >= milestone && !reported.has(milestone))
}

export function isSectionSeen(
  visibleHeight: number,
  sectionHeight: number,
  viewportHeight: number,
) {
  if (sectionHeight <= 0) return false
  return visibleHeight / sectionHeight >= 0.4 || visibleHeight >= viewportHeight * 0.5
}

export function outboundHost(href: string, currentHost: string) {
  try {
    const url = new URL(href, `https://${currentHost}`)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    const host = url.hostname
    const site = currentHost.split(":")[0] ?? currentHost
    if (host === site || host === "sniptide.com" || host.endsWith(".sniptide.com")) return null
    return host
  } catch {
    return null
  }
}
