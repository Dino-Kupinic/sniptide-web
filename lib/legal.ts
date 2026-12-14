import { posthogHost } from "./posthog"

export const operator = {
  name: "Dino Kupinic",
  street: "Pfeiffergasse 5",
  city: "1150 Vienna",
  country: "Austria",
  email: "office@sniptide.com",
  phone: undefined as string | undefined,

  legalForm: undefined as string | undefined,
  register: undefined as string | undefined,
  vatId: undefined as string | undefined,
  tradeAuthority: undefined as string | undefined,
  chamber: undefined as string | undefined,

  ownership: "The operator named above owns Sniptide in full.",
  purpose: "Operating the Sniptide pastebin service and publishing its open-source software.",
}

export const hosting = {
  provider: "netcup GmbH",
  country: "Germany",

  logDays: 14,

  backupDays: 30,
}

export const cdn = {
  provider: "Cloudflare, Inc.",
  country: "the United States",
}

export const emailProvider = "Resend, Inc."

export const analyticsInEu = posthogHost.includes("//eu.")

export const lastUpdated = "1 December 2026"

export const minimumAge = 16

export const legalLinks = [
  { label: "Terms", href: "/terms" },
  { label: "Acceptable use", href: "/acceptable-use" },
  { label: "Privacy", href: "/privacy" },
  { label: "Impressum", href: "/impressum" },

  { label: "Copyright", href: "/copyright" },
]

export const authority = {
  name: "Datenschutzbehörde",
  address: "Barichgasse 40-42, 1030 Vienna, Austria",
  url: "https://www.dsb.gv.at",
}
