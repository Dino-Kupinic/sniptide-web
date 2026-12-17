export const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY

export const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com"

export const posthogProxyPath = "/_site/ph"

export type DeploymentEnvironment = "production" | "preview" | "development"

export function deploymentEnvironment(hostname: string): DeploymentEnvironment {
  if (hostname === "sniptide.com") return "production"
  if (/^\d+\.sniptide\.com$/.test(hostname)) return "preview"
  return "development"
}

export function isProductionHost(hostname: string) {
  return deploymentEnvironment(hostname) === "production"
}

export function posthogAssetsHost(host: string) {
  return host.replace(/^(https?:\/\/)(\w+)\.i\.posthog\.com/, "$1$2-assets.i.posthog.com")
}

export const countryPath = "/_site/country"

export function visitorCountry(headers: Headers) {
  const value =
    headers.get("cf-ipcountry") ??
    headers.get("x-vercel-ip-country") ??
    headers.get("cloudfront-viewer-country")
  const code = value?.trim().toUpperCase()
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null
}

export function withCountry(properties: Record<string, unknown>, country: string | null) {
  if (!country || properties.$cookieless_mode !== true || properties.$geoip_country_code) return
  properties.$geoip_country_code = country
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(country)
    if (name && name !== country) properties.$geoip_country_name = name
  } catch {}
}

const ignoredExceptionMessages = [
  /Object Not Found Matching Id:\d+, MethodName:\w+, ParamCount:\d+/,
  /^ResizeObserver loop (?:completed with undelivered notifications|limit exceeded)\.?$/,
]

export function isIgnoredException(event: {
  event?: string
  properties?: Record<string, unknown>
}) {
  if (event.event !== "$exception") return false
  const list = event.properties?.$exception_list
  if (!Array.isArray(list)) return false
  return list.some((entry) => {
    if (!entry || typeof entry !== "object" || !("value" in entry)) return false
    const { value } = entry as { value?: unknown }
    return (
      typeof value === "string" && ignoredExceptionMessages.some((pattern) => pattern.test(value))
    )
  })
}
