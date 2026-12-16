import {
  BlocksIcon,
  BookOpenIcon,
  BracesIcon,
  ChartColumnIcon,
  DownloadIcon,
  FolderSyncIcon,
  GaugeIcon,
  HistoryIcon,
  KeyRoundIcon,
  LayoutTemplateIcon,
  LibraryBigIcon,
  Link2Icon,
  MailIcon,
  MonitorPlayIcon,
  NewspaperIcon,
  PackageIcon,
  PaletteIcon,
  PlugIcon,
  ScaleIcon,
  ServerIcon,
  ShieldCheckIcon,
  SquareTerminalIcon,
  TagIcon,
  TelescopeIcon,
  WalletIcon,
} from "lucide-react"
import type { ComponentType } from "react"

import { GitHubMark } from "@/components/github-mark"

import { documentation, mcpEndpoint } from "./agent-docs"
import { docsPages, links } from "./links"
import { templatesPath } from "./templates"

export type NavItem = {
  label: string
  href: string
  icon: ComponentType<{ className?: string }>

  external?: boolean

  nofollow?: boolean
}

export type NavGroup = { label: string; items: NavItem[] }

export type NavFeature = NavItem & {
  description: string
  action: string
  visual: "templates" | "terminal" | "github"
}

export type NavStrip =
  | { kind: "copy"; label: string; value: string }
  | { kind: "link"; label: string; title: string; href: string; note?: string }

export type NavMenu = { label: string; groups: NavGroup[]; feature: NavFeature; strip: NavStrip }

export const navMenus: NavMenu[] = [
  {
    label: "Product",
    groups: [
      {
        label: "Save and reuse",
        items: [
          {
            label: "Snippet library",
            href: "#features",
            icon: LibraryBigIcon,
          },
          {
            label: "Folder sync",
            href: "#recipes",
            icon: FolderSyncIcon,
          },
          {
            label: "Revisions",
            href: docsPages.revisions,
            icon: HistoryIcon,
          },
          {
            label: "Import",
            href: docsPages.importGist,
            icon: DownloadIcon,
          },
        ],
      },
      {
        label: "Share and sync",
        items: [
          {
            label: "Sharing",
            href: "#sharing",
            icon: Link2Icon,
          },
          {
            label: "Env sync",
            href: "#secrets",
            icon: KeyRoundIcon,
          },
          {
            label: "Analytics",
            href: docsPages.analytics,
            icon: ChartColumnIcon,
          },
          {
            label: "Live demo",
            href: links.demo,
            nofollow: true,
            icon: MonitorPlayIcon,
          },
        ],
      },
    ],
    feature: {
      label: "New templates",
      description:
        "Start a paste from more than 70 templates for agent files, deploys, docs and team plans.",
      action: "Browse templates",
      href: templatesPath,
      icon: LayoutTemplateIcon,
      visual: "templates",
    },
    strip: {
      kind: "copy",
      label: "Run it on your own server",
      value: "curl -fsSL https://sniptide.com/install.sh | sh",
    },
  },
  {
    label: "Developers",
    groups: [
      {
        label: "Connect an agent",
        items: [
          {
            label: "MCP server",
            href: documentation.mcp.url,
            icon: PlugIcon,
          },
          {
            label: "CLI",
            href: documentation.cli.url,
            icon: SquareTerminalIcon,
          },
          {
            label: "Extensions",
            href: "#extensions",
            icon: BlocksIcon,
          },
          {
            label: "OAuth sign-in",
            href: documentation.oauth.url,
            icon: ShieldCheckIcon,
          },
        ],
      },
      {
        label: "Build and run",
        items: [
          {
            label: "REST API",
            href: links.apiDocs,
            icon: BracesIcon,
          },
          {
            label: "SDKs",
            href: docsPages.sdks,
            icon: PackageIcon,
          },
          {
            label: "Self-hosting",
            href: links.selfHost,
            icon: ServerIcon,
          },
        ],
      },
    ],
    feature: {
      label: "Documentation",
      description: "Guides for every feature, from your first paste to running your own server.",
      action: "Read the docs",
      href: links.docs,
      icon: BookOpenIcon,
      visual: "terminal",
    },
    strip: { kind: "copy", label: "MCP endpoint", value: mcpEndpoint },
  },
  {
    label: "Resources",
    groups: [
      {
        label: "About",
        items: [
          {
            label: "Vision",
            href: "/vision",
            icon: TelescopeIcon,
          },
          {
            label: "Pricing",
            href: "/pricing",
            icon: WalletIcon,
          },
          {
            label: "Blog",
            href: "/blog",
            icon: NewspaperIcon,
          },
          {
            label: "Templates",
            href: templatesPath,
            icon: LayoutTemplateIcon,
          },
          {
            label: "Contact",
            href: "/contact",
            icon: MailIcon,
          },
        ],
      },
      {
        label: "Brand and releases",
        items: [
          {
            label: "Brand guidelines",
            href: "/brand",
            icon: PaletteIcon,
          },
          {
            label: "Changelog",
            href: "/changelog",
            icon: TagIcon,
          },
        ],
      },
      {
        label: "Compare",
        items: [
          {
            label: "Compare Sniptide",
            href: "/compare",
            icon: ScaleIcon,
          },
          {
            label: "Benchmarks",
            href: "/benchmarks",
            icon: GaugeIcon,
          },
        ],
      },
    ],
    feature: {
      label: "Open source",
      description:
        "Sniptide is open source under the AGPL. Read the code, open an issue or star it.",
      action: "View on GitHub",
      href: links.github,
      icon: GitHubMark,
      external: true,
      visual: "github",
    },

    strip: {
      kind: "link",
      label: "From the blog",
      title: "Why we built a pastebin for agents",
      href: "/blog",
      note: "Coming soon",
    },
  },
]

export type LatestPost = { title: string; href: string }

export function sectionHref(href: string, sectionBase: string) {
  return href.startsWith("#") ? `${sectionBase}${href}` : href
}

export function resolveNavMenus({
  sectionBase = "",
  latestPost,
}: {
  sectionBase?: string
  latestPost?: LatestPost | null
}): NavMenu[] {
  return navMenus.map((menu) => ({
    ...menu,
    groups: menu.groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, href: sectionHref(item.href, sectionBase) })),
    })),
    strip:
      latestPost && menu.strip.kind === "link" && menu.strip.href === "/blog"
        ? { kind: "link", label: menu.strip.label, title: latestPost.title, href: latestPost.href }
        : menu.strip,
  }))
}

export function menuItems(menu: NavMenu): NavItem[] {
  return [...menu.groups.flatMap((group) => group.items), menu.feature]
}

export const navLinks = [{ label: "Docs", href: links.docs }]

export function linkAttributes(item: Pick<NavItem, "external" | "nofollow">) {
  const rel = [
    ...(item.external ? ["noopener", "noreferrer"] : []),
    ...(item.nofollow ? ["nofollow"] : []),
  ].join(" ")
  return {
    ...(item.external ? { target: "_blank" } : {}),
    ...(rel ? { rel } : {}),
  }
}
