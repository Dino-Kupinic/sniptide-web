import { links } from "@/lib/links"

export type CtaTarget =
  | "sign_up"
  | "sign_in"
  | "new_paste"
  | "use_template"
  | "dashboard"
  | "import_gist"
  | "collections"
  | "api_docs"
  | "github"
  | "docs"
  | "self_host"
  | "demo"
  | "copy_setup_prompt"
  | "anchor"

const targets: Record<string, CtaTarget> = {
  [links.signUp]: "sign_up",
  [links.signIn]: "sign_in",
  [links.newPaste]: "new_paste",
  [links.dashboard]: "dashboard",
  [links.importGist]: "import_gist",
  [links.collections]: "collections",
  [links.apiDocs]: "api_docs",
  [links.github]: "github",
  [links.docs]: "docs",
  [links.selfHost]: "self_host",
  [links.demo]: "demo",
}

export function ctaTarget(href: string | null): CtaTarget | null {
  if (!href || href === "#") return null
  if (href.startsWith("#")) return "anchor"

  if (href.startsWith(`${links.newPaste}?template=`)) return "use_template"
  return targets[href] ?? null
}

export function ctaEvent(link: Element) {
  const target = ctaTarget(link.getAttribute("href"))
  const location = link.closest("[data-cta-location]")?.getAttribute("data-cta-location")
  return target && location ? { location, target } : null
}
