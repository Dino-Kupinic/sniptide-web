import { z } from "zod"

import { formatPostDate } from "@/lib/blog"
import { links } from "@/lib/links"
import { siteName, siteUrl } from "@/lib/site"

export const templateCategories = {
  agents: "Agent files",
  deploy: "Docker and deploy",
  project: "Project setup",
  specs: "Specs",
  discovery: "Discovery",
  writing: "Writing",
  email: "Email",
  strategy: "Strategy",
  planning: "Planning",
  research: "Research",
  hiring: "Hiring and onboarding",
  meetings: "Meetings and reviews",
} as const

export const templateDepartments = {
  engineering: "Engineering",
  product: "Product",
  marketing: "Marketing",
  sales: "Sales",
  people: "People",
  operations: "Operations",
} as const

export type TemplateDepartment = keyof typeof templateDepartments

const departmentKeys = Object.keys(templateDepartments) as [
  TemplateDepartment,
  ...TemplateDepartment[],
]

export type TemplateCategory = keyof typeof templateCategories

const categoryKeys = Object.keys(templateCategories) as [TemplateCategory, ...TemplateCategory[]]

export const templateLogos = ["claude", "cursor", "openai", "github", "docker", "grok-bot"] as const

export type TemplateLogo = (typeof templateLogos)[number]

export const templateIcons = [
  "architecture",
  "authors",
  "caddy",
  "certificate",
  "changelog",
  "codeowners",
  "console",
  "contributing",
  "dependabot",
  "diff",
  "document",
  "email",
  "font",
  "gemini-ai",
  "lock",
  "log",
  "nginx",
  "readme",
  "roadmap",
  "robot",
  "robots",
  "rocket",
  "search",
  "table",
  "todo",
  "tune",
] as const

export type TemplateIcon = (typeof templateIcons)[number]

export const templateIconPath = (icon: TemplateIcon) => `/templates/icons/${icon}.svg`

const name = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

export const templateSchema = z.object({
  title: z.string().min(1).max(50),

  query: z.string().min(1),

  description: z.string().min(50).max(160),

  answer: z.string().min(80).max(360),
  category: z.enum(categoryKeys),
  department: z.enum(departmentKeys),

  logo: z.enum(templateLogos).optional(),
  icon: z.enum(templateIcons).optional(),
  mark: z.string().min(1).max(16).optional(),

  updated: z.iso.date(),

  indexed: z.boolean().default(false),

  files: z.array(z.string().min(1).max(120)).min(1).max(10),

  related: z.array(name).default([]),

  post: name.optional(),
})

export type TemplateFrontmatter = z.infer<typeof templateSchema>
export type TemplateMeta = TemplateFrontmatter & { name: string }
export type TemplateFile = { path: string; content: string; language: string }

export const templatesPath = "/templates"

export function templatePath(name: string) {
  return `${templatesPath}/${name}`
}

export function templateMarkdownPath(name: string) {
  return `${templatePath(name)}.md`
}

export function templateJsonPath(name: string) {
  return `${templatePath(name)}.json`
}

export function templateRawPath(name: string, file: string) {
  return `${templatePath(name)}/raw/${file}`
}

export function templateEditorUrl(name: string) {
  return `${links.newPaste}?template=${encodeURIComponent(name)}`
}

export function nameFromPath(path: string) {
  return path.replace(/\/template\.mdx?$/, "").replace(/^.*\//, "")
}

export function languageFor(path: string) {
  const file = path.replace(/^.*\//, "")
  if (file === "Dockerfile" || file.endsWith(".Dockerfile")) return "dockerfile"
  if (file === ".env" || file.startsWith(".env.")) return "dotenv"
  const extension = file.includes(".") ? file.replace(/^.*\./, "").toLowerCase() : ""
  const byExtension: Record<string, string> = {
    md: "markdown",
    mdc: "markdown",
    json: "json",
    yml: "yaml",
    yaml: "yaml",
    sh: "bash",
    ts: "ts",
    js: "js",
  }
  return byExtension[extension] ?? "text"
}

export function templateRobots(template: Pick<TemplateMeta, "indexed">) {
  return template.indexed ? undefined : { index: false, follow: true }
}

export function indexedTemplates<T extends TemplateMeta>(templates: T[]): T[] {
  return templates.filter((template) => template.indexed)
}

export function sortTemplates<T extends TemplateMeta>(templates: T[]): T[] {
  const departments = Object.keys(templateDepartments)
  const categories = Object.keys(templateCategories)
  return [...templates].sort(
    (a, b) =>
      departments.indexOf(a.department) - departments.indexOf(b.department) ||
      categories.indexOf(a.category) - categories.indexOf(b.category) ||
      a.title.replace(/^\./, "").localeCompare(b.title.replace(/^\./, "")),
  )
}

export function matchesTemplateQuery(
  template: Pick<
    TemplateMeta,
    "title" | "description" | "query" | "category" | "department" | "files"
  >,
  query: string,
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = [
    template.title,
    template.description,
    template.query,
    templateCategories[template.category],
    templateDepartments[template.department],
    ...template.files,
  ]
    .join(" ")
    .toLowerCase()
  return words.every((word) => haystack.includes(word))
}

export const formatTemplateDate = formatPostDate

export function fence(content: string, language: string) {
  const longest = Math.max(2, ...[...content.matchAll(/`+/g)].map(([run]) => run.length))
  const ticks = "`".repeat(longest + 1)
  return `${ticks}${language === "text" ? "" : language}\n${content.replace(/\n$/, "")}\n${ticks}`
}

export function renderTemplateMarkdown(
  template: TemplateMeta,
  files: TemplateFile[],
  explanation: string,
) {
  const canonical = `${siteUrl}${templatePath(template.name)}`
  const fileSections = files
    .map((file) => `### ${file.path}\n\n${fence(file.content, file.language)}`)
    .join("\n\n")
  return `# ${template.title}

> ${template.answer}

Updated ${formatTemplateDate(template.updated)}. Canonical: ${canonical}
Open it in the Sniptide editor: ${templateEditorUrl(template.name)}
Files as JSON: ${siteUrl}${templateJsonPath(template.name)}

## Files

${fileSections}

${explanation.trim()}
`
}

export function templateJson(template: TemplateMeta, files: TemplateFile[]) {
  return {
    name: template.name,
    title: template.title,
    description: template.description,
    category: template.category,
    updated: template.updated,
    url: `${siteUrl}${templatePath(template.name)}`,
    files: files.map((file) => ({
      name: file.path,
      language: file.language,
      content: file.content,
    })),
  }
}

export type TemplateVisual =
  { kind: "logo"; src: string; ratio: number } | { kind: "icon"; src: string; mark: string }

export const templatePreviewLines = 10

export function templateIndexEntry(
  template: TemplateMeta,
  visual: TemplateVisual | null,
  mainFile: string | null,
) {
  return {
    name: template.name,
    title: template.title,
    description: template.description,
    category: template.category,
    department: template.department,
    url: `${siteUrl}${templatePath(template.name)}`,
    files: template.files,
    visual,
    preview: mainFile?.split("\n").slice(0, templatePreviewLines).join("\n") ?? null,
  }
}

function breadcrumb(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

const directoryUrl = `${siteUrl}${templatesPath}`

export function templateStructuredData(template: TemplateMeta, files: TemplateFile[]) {
  const url = `${siteUrl}${templatePath(template.name)}`
  const languages = [...new Set(files.map((file) => file.language).filter((l) => l !== "text"))]
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        "@id": `${url}#code`,
        name: template.title,
        description: template.description,
        url,
        mainEntityOfPage: url,
        codeSampleType: "template",
        ...(languages.length > 0 ? { programmingLanguage: languages } : {}),
        dateModified: template.updated,
        image: `${url}/opengraph-image`,
        inLanguage: "en",
        isAccessibleForFree: true,
        publisher: { "@id": `${siteUrl}/#organization` },
        encoding: files.map((file) => ({
          "@type": "MediaObject",
          name: file.path,
          contentUrl: `${siteUrl}${templateRawPath(template.name, file.path)}`,
          encodingFormat: "text/plain",
        })),
      },
      breadcrumb([
        { name: siteName, url: siteUrl },
        { name: "Templates", url: directoryUrl },
        { name: template.title, url },
      ]),
    ],
  }
}

export function directoryStructuredData(templates: TemplateMeta[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${directoryUrl}#page`,
        name: "Templates",
        url: directoryUrl,
        description: templatesDescription,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: sortTemplates(templates).map((template, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: template.title,
            url: `${siteUrl}${templatePath(template.name)}`,
          })),
        },
      },
      breadcrumb([
        { name: siteName, url: siteUrl },
        { name: "Templates", url: directoryUrl },
      ]),
    ],
  }
}

export const templatesDescription =
  "Copy-ready templates for agent files and everyday config, from CLAUDE.md and AGENTS.md to Docker Compose and CI."
