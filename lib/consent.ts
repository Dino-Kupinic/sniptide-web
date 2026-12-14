export const consentCategories = ["analytics", "replay"] as const
export type ConsentCategory = (typeof consentCategories)[number]
export type Consent = Record<ConsentCategory, boolean>

export type ConsentState = Consent | null

export const noConsent: Consent = { analytics: false, replay: false }
export const fullConsent: Consent = { analytics: true, replay: true }

const consentCookie = "sniptide_consent"

const consentMaxAge = 60 * 60 * 24 * 182

const changeEvent = "sniptide:consent-change"
const openEvent = "sniptide:consent-open"

export function normalizeConsent(consent: Consent): Consent {
  return { analytics: consent.analytics, replay: consent.analytics && consent.replay }
}

export function encodeConsent(consent: Consent) {
  const granted = consentCategories.filter((category) => normalizeConsent(consent)[category])
  return granted.length ? granted.join(".") : "none"
}

export function decodeConsent(value: string | undefined): ConsentState {
  if (value === "granted") return fullConsent
  if (value === "denied" || value === "none") return noConsent
  if (!value) return null
  const parts = value.split(".")
  if (!parts.every((part) => (consentCategories as readonly string[]).includes(part))) return null
  return normalizeConsent({
    analytics: parts.includes("analytics"),
    replay: parts.includes("replay"),
  })
}

export function parseConsent(cookies: string): ConsentState {
  for (const part of cookies.split(";")) {
    const [name, value] = part.trim().split("=")
    if (name === consentCookie) return decodeConsent(value)
  }
  return null
}

export function consentLabel(consent: ConsentState) {
  if (!consent) return "pending"
  if (!consent.analytics) return "denied"
  return consent.replay ? "analytics_replay" : "analytics"
}

export function consentCookieDomain(hostname: string) {
  return hostname === "sniptide.com" || hostname.endsWith(".sniptide.com")
    ? ".sniptide.com"
    : undefined
}

export function serializeConsent(consent: Consent, hostname: string, secure: boolean) {
  const domain = consentCookieDomain(hostname)
  return [
    `${consentCookie}=${encodeConsent(consent)}`,
    "Path=/",
    `Max-Age=${consentMaxAge}`,
    "SameSite=Lax",
    domain && `Domain=${domain}`,
    secure && "Secure",
  ]
    .filter(Boolean)
    .join("; ")
}

export function readConsent(): ConsentState {
  try {
    return parseConsent(document.cookie)
  } catch {
    return null
  }
}

export function writeConsent(consent: Consent) {
  const next = normalizeConsent(consent)
  try {
    document.cookie = serializeConsent(
      next,
      window.location.hostname,
      window.location.protocol === "https:",
    )
  } catch {}
  window.dispatchEvent(new CustomEvent<Consent>(changeEvent, { detail: next }))
}

export function onConsentChange(listener: (consent: Consent) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<Consent>).detail)
  window.addEventListener(changeEvent, handle)
  return () => window.removeEventListener(changeEvent, handle)
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(openEvent))
}

export function onConsentSettingsOpen(listener: () => void) {
  window.addEventListener(openEvent, listener)
  return () => window.removeEventListener(openEvent, listener)
}
