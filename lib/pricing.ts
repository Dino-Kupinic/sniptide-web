import { cdn, emailProvider, hosting } from "./legal"

export type PricingCell = string | true

export type PricingRow = {
  label: string
  cloud: PricingCell
  selfHost: PricingCell
}

export const pricingDescription =
  "Sniptide Cloud and self-hosted Sniptide are both free. There is no paid plan yet."

export const pricingInstallCommand = "curl -fsSL https://sniptide.com/install.sh | sh"

// Sniptide has no paid plan, so the page and pricing.md state that plainly and name no prices or
// tiers. Sniptide Cloud is the hosted app at sniptide.com, which runs on one server, so neither
// claims anything about regions or redundancy. The rows below follow the app's self-hosting docs:
// ACCOUNT_STORAGE_BYTES and ACCOUNT_PASTE_LIMIT accept "unlimited", and SNIPTIDE_EDITION=selfhost
// marks public links noindex while the cloud edition lets search engines list them.
export const pricingRows: PricingRow[] = [
  { label: "Price", cloud: "Free", selfHost: "Free, plus your server" },
  { label: "Who runs the server", cloud: "We do", selfHost: "You do" },
  {
    label: "Where it runs",
    cloud: `${hosting.provider}, ${hosting.country}`,
    selfHost: "Wherever you choose",
  },
  {
    label: "Pastes, collections, MCP server, CLI and extensions",
    cloud: true,
    selfHost: true,
  },
  { label: "End-to-end encrypted pastes and env sync", cloud: true, selfHost: true },
  {
    label: "Storage and paste limits",
    cloud: "Per account, shown in Settings",
    selfHost: "You set them, or none",
  },
  { label: "Upgrades", cloud: "Applied for you", selfHost: "You pull each release" },
  {
    label: "Public pastes in search results",
    cloud: true,
    selfHost: "Off, links are noindex",
  },
  { label: "No ads", cloud: true, selfHost: true },
  { label: "Open source under AGPL-3.0", cloud: true, selfHost: true },
]

export const pricingPlans = [
  {
    name: "Sniptide Cloud",
    price: "Free",
    summary: "Sign up at sniptide.com and start saving snippets. We run the server for you.",
  },
  {
    name: "Your own server",
    price: "Free",
    summary: "Install Sniptide with one command and pay only for the server it runs on.",
  },
] as const

export const pricingQuestions = [
  {
    question: "Will Sniptide Cloud stay free?",
    answer:
      "Paid plans may come later for people who need more than a free account holds, such as more storage. No plan or price is decided yet. If one comes, this page will say what it includes and what stays free.",
  },
  {
    question: "Will self-hosting stay free?",
    answer:
      "Yes. Sniptide is open source under the AGPL-3.0 license and will stay open source, so running it on your own server costs only the server.",
  },
  {
    question: "Where does Sniptide Cloud keep my data?",
    answer: `On a server from ${hosting.provider} in ${hosting.country}. ${cdn.provider} sits in front of it and ${emailProvider} delivers its emails, and both are companies in the United States. The privacy policy lists every service that handles your data and why.`,
  },
  {
    question: "Does Sniptide show ads?",
    answer:
      "No. Neither Sniptide Cloud nor a server you run shows ads, and nobody who opens one of your links sees any.",
  },
] as const
