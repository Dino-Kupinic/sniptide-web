import posthog from "posthog-js"

import { isAnalyticsExcluded } from "@/lib/analytics-preference"
import { isChunkLoadEvent, isReloadingForChunk } from "@/lib/chunk-reload"
import {
  consentCookieDomain,
  consentLabel,
  type ConsentState,
  onConsentChange,
  readConsent,
} from "@/lib/consent"
import { ctaEvent } from "@/lib/cta"
import { isSectionSeen, newMilestones, outboundHost, scrollPercent } from "@/lib/funnel"
import {
  countryPath,
  deploymentEnvironment,
  isIgnoredException,
  isProductionHost,
  posthogHost,
  posthogKey,
  posthogProxyPath,
  withCountry,
} from "@/lib/posthog"

let started = false
let ready = false
let consent: ConsentState = null
let country: string | null = null

const pending: [string, Record<string, string | number | boolean> | undefined][] = []

const countryTimeout = 1500

export function startTracking() {
  if (started || !posthogKey || isAnalyticsExcluded()) return

  if (!isProductionHost(window.location.hostname)) return
  started = true

  void loadCountry().then((value) => {
    country = value
    init()
  })
}

async function loadCountry() {
  try {
    const response = await fetch(countryPath, { signal: AbortSignal.timeout(countryTimeout) })
    if (!response.ok) return null
    const { country } = (await response.json()) as { country?: unknown }
    return typeof country === "string" && /^[A-Z]{2}$/.test(country) ? country : null
  } catch {
    return null
  }
}

function init() {
  if (!posthogKey || isAnalyticsExcluded()) return
  consent = readConsent()
  const analytics = consent?.analytics ?? false
  const environment = deploymentEnvironment(window.location.hostname)

  posthog.init(posthogKey, {
    api_host: posthogProxyPath,
    ui_host: posthogHost.replace(".i.posthog.com", ".posthog.com"),
    defaults: "2026-08-30",

    cookieless_mode: "on_reject",
    opt_out_capturing_by_default: true,

    cross_subdomain_cookie: true,
    capture_performance: { web_vitals: true },
    capture_exceptions: true,
    capture_heatmaps: analytics,
    capture_dead_clicks: analytics,
    disable_session_recording: !consent?.replay,
    disable_surveys: true,
    before_send: (event) => {
      if (!event || isAnalyticsExcluded() || isIgnoredException(event)) return null
      if (isReloadingForChunk() && isChunkLoadEvent(event)) return null
      event.properties.surface = "marketing"
      event.properties.consent = consentLabel(consent)
      event.properties.environment = environment
      withCountry(event.properties, country)
      return event
    },
  })
  applyConsent(consent)
  onConsentChange(applyConsent)
  listen()
  ready = true
  for (const [event, properties] of pending.splice(0)) track(event, properties)
}

export function track(event: string, properties?: Record<string, string | number | boolean>) {
  if (!started || isAnalyticsExcluded()) return
  if (ready) posthog.capture(event, properties)
  else pending.push([event, properties])
}

function applyConsent(next: ConsentState) {
  const previous = posthog.get_explicit_consent_status()
  consent = next

  if (next?.replay) {
    posthog.set_config({ disable_session_recording: false })
    posthog.startSessionRecording()
  } else if (posthog.sessionRecordingStarted()) {
    posthog.stopSessionRecording()
  }

  if (next?.analytics) {
    if (previous !== "granted") posthog.opt_in_capturing({ captureEventName: false })
    posthog.set_config({ capture_heatmaps: true, capture_dead_clicks: true })
    return
  }

  if (previous === "granted") {
    posthog.set_config({ capture_heatmaps: false, capture_dead_clicks: false })
  }
  if (next) {
    if (previous !== "denied") posthog.opt_out_capturing()
  } else if (previous !== "pending") {
    posthog.clear_opt_in_out_capturing()
  }
  if (previous === "granted") clearPostHogStorage()
}

function clearPostHogStorage() {
  try {
    for (const part of document.cookie.split(";")) {
      const name = part.split("=")[0]?.trim()
      if (!name?.startsWith("ph_")) continue
      const expired = `${name}=; Path=/; Max-Age=0`
      const domain = consentCookieDomain(window.location.hostname)
      document.cookie = expired
      if (domain) document.cookie = `${expired}; Domain=${domain}`
    }
    for (const storage of [window.localStorage, window.sessionStorage]) {
      for (const key of Object.keys(storage)) {
        if (key.startsWith("ph_") || key.startsWith("__ph")) storage.removeItem(key)
      }
    }
  } catch {}
}

function listen() {
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null
    if (!link) return
    const cta = ctaEvent(link)
    if (cta) {
      track("cta_clicked", cta)
      return
    }
    const host = outboundHost(link.getAttribute("href") ?? "", window.location.host)
    if (host) {
      const location =
        link.closest("[data-cta-location]")?.getAttribute("data-cta-location") ?? "page"
      track("outbound_link_clicked", { location, host })
    }
  })
}

export function watchPage() {
  if (!started) return () => {}
  const path = window.location.pathname
  const reported = new Set<number>()
  const seen = new Set<Element>()
  const sections = [...document.querySelectorAll("main [data-cta-location]")]

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (seen.has(entry.target)) continue
        const visible = entry.intersectionRect.height
        if (!isSectionSeen(visible, entry.boundingClientRect.height, window.innerHeight)) continue
        seen.add(entry.target)
        observer.unobserve(entry.target)
        track("section_viewed", {
          section: entry.target.getAttribute("data-cta-location") ?? "unknown",
          position: sections.indexOf(entry.target) + 1,
        })
      }
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] },
  )
  for (const section of sections) observer.observe(section)

  let frame = 0
  const measure = () => {
    frame = 0
    const percent = scrollPercent(
      window.scrollY,
      window.innerHeight,
      document.documentElement.scrollHeight,
    )
    for (const milestone of newMilestones(percent, reported)) {
      reported.add(milestone)
      track("scroll_depth_reached", { percent: milestone, path })
    }
  }
  const onScroll = () => {
    if (!frame) frame = window.requestAnimationFrame(measure)
  }
  window.addEventListener("scroll", onScroll, { passive: true })

  return () => {
    observer.disconnect()
    window.removeEventListener("scroll", onScroll)
    if (frame) window.cancelAnimationFrame(frame)
  }
}
