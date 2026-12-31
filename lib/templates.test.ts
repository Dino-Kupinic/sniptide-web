import { describe, expect, test } from "bun:test"
import { readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { generateMetadata } from "@/app/templates/[name]/page"
import { GET as getRaw } from "@/app/templates/[name]/raw/[...path]/route"
import { GET as getJson } from "@/app/templates/json/[name]/route"
import { GET as getIndex } from "@/app/templates/json/route"
import { GET as getMarkdown } from "@/app/templates/md/[name]/route"
import { getPosts } from "@/lib/blog-source"
import { siteUrl } from "@/lib/site"
import { getTemplates, readTemplateFiles, templatesDir } from "@/lib/template-source"
import {
  fence,
  indexedTemplates,
  languageFor,
  matchesTemplateQuery,
  nameFromPath,
  templateDepartments,
  templateEditorUrl,
  templateStructuredData,
} from "@/lib/templates"

const templates = getTemplates()

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? filesIn(path) : [path]
  })
}

const indexed = [
  "agents-md",
  "claude-code-skill",
  "claude-md",
  "copilot-instructions",
  "cursor-rules",
  "dependabot-yml",
  "gemini-md",
  "github-actions-docker",
  "mcp-json",
  "python-dockerfile",
  "release-notes",
  "security-md",
]

const params = (name: string) => ({ params: Promise.resolve({ name }) })

describe("template content", () => {
  test("every template is published", () => {
    expect(templates.map((template) => template.name).sort()).toEqual([
      "30-60-90-day-plan-template",
      "adr-template",
      "agents-md",
      "brand-voice-guide",
      "caddyfile-reverse-proxy",
      "case-study-template",
      "claude-code-hooks",
      "claude-code-skill",
      "claude-code-subagent",
      "claude-md",
      "codeowners",
      "cold-email-templates",
      "competitive-analysis-template",
      "content-brief-template",
      "content-calendar-template",
      "contributing-md",
      "copilot-instructions",
      "creative-brief-template",
      "cursor-mcp-json",
      "cursor-rules",
      "customer-interview-guide",
      "customer-journey-map-template",
      "dependabot-yml",
      "design-doc-template",
      "discovery-call-script",
      "docker-compose-env-file",
      "docker-compose-postgres",
      "docker-compose-redis",
      "employee-onboarding-checklist",
      "env-example",
      "follow-up-email-templates",
      "gemini-md",
      "github-actions-docker",
      "github-actions-node-ci",
      "github-issue-templates",
      "go-to-market-plan-template",
      "grok-bot",
      "interview-scorecard-template",
      "job-description-template",
      "launch-announcement",
      "lean-canvas-template",
      "llms-txt",
      "marketing-plan-template",
      "mcp-json",
      "meeting-agenda-template",
      "newsletter-template",
      "nextjs-dockerfile",
      "nginx-reverse-proxy",
      "okr-template",
      "one-on-one-meeting-template",
      "performance-review-template",
      "positioning-statement-template",
      "postmortem-template",
      "prd-for-agents",
      "press-release-template",
      "product-hunt-launch-checklist",
      "product-market-fit-survey",
      "product-one-pager-template",
      "product-roadmap-template",
      "pull-request-template",
      "python-dockerfile",
      "raci-chart-template",
      "readme-template",
      "release-notes",
      "robots-txt-ai-crawlers",
      "runbook-template",
      "sales-battlecard-template",
      "sales-proposal-template",
      "security-md",
      "swot-analysis-template",
      "user-persona-template",
      "user-stories",
      "weekly-status-report-template",
      "welcome-email-template",
    ])
  })

  test("every folder is a template", () => {
    const folders = readdirSync(templatesDir).filter((entry) =>
      statSync(join(templatesDir, entry)).isDirectory(),
    )
    expect(folders.sort()).toEqual(templates.map((template) => template.name).sort())
  })

  test("files/ holds exactly the files the frontmatter lists", () => {
    for (const template of templates) {
      const dir = join(templatesDir, template.name, "files")
      const onDisk = filesIn(dir).map((path) => relative(dir, path))
      expect(onDisk.sort()).toEqual([...template.files].sort())
      for (const file of readTemplateFiles(template)) expect(file.content.trim()).not.toBe("")
    }
  })

  test("related templates and posts exist", () => {
    const names = new Set(templates.map((template) => template.name))
    const posts = new Set(getPosts().map((post) => post.slug))
    for (const template of templates) {
      for (const name of template.related) {
        expect(names.has(name)).toBe(true)
        expect(name).not.toBe(template.name)
      }
      if (template.post) expect(posts.has(template.post)).toBe(true)
    }
  })

  test("titles are unique, since each page answers its own query", () => {
    const titles = templates.map((template) => template.title)
    expect(new Set(titles).size).toBe(titles.length)
  })

  test("every template has a visual for its card and share image", () => {
    for (const template of templates) {
      const visual = template.logo ?? (template.icon && template.mark)
      expect(visual, template.name).toBeTruthy()
    }
  })

  test("every department has a template", () => {
    const departments = new Set<string>(templates.map((template) => template.department))
    expect([...departments].sort()).toEqual(Object.keys(templateDepartments).sort())
  })

  test("only the chosen templates are indexed", () => {
    expect(
      indexedTemplates(templates)
        .map((template) => template.name)
        .sort(),
    ).toEqual(indexed)
  })

  test("the sitemap lists the directory and only the indexed templates", async () => {
    const urls = (await sitemap()).map((entry) => entry.url)
    expect(urls).toContain(`${siteUrl}/templates`)
    expect(urls.filter((url) => url.startsWith(`${siteUrl}/templates/`)).sort()).toEqual(
      indexed.map((name) => `${siteUrl}/templates/${name}`),
    )
  })

  test("a pruned page asks not to be indexed and a kept page doesn't", async () => {
    const pruned = await generateMetadata(params("okr-template"))
    expect(pruned.robots).toEqual({ index: false, follow: true })
    const kept = await generateMetadata(params("mcp-json"))
    expect(kept.robots).toBeUndefined()
  })

  test("robots.txt doesn't block templates, so crawlers can read their noindex", () => {
    expect(JSON.stringify(robots().rules)).not.toContain("/templates")
  })
})

describe("template helpers", () => {
  test("search matches every word across title, category and file names", () => {
    const template = templates.find((item) => item.name === "docker-compose-postgres")
    if (!template) throw new Error("Missing template")
    expect(matchesTemplateQuery(template, "compose.yaml")).toBe(true)
    expect(matchesTemplateQuery(template, "docker deploy")).toBe(true)
    expect(matchesTemplateQuery(template, "docker cursor")).toBe(false)
    expect(matchesTemplateQuery(template, "  ")).toBe(true)
  })

  test("names come from the folder", () => {
    expect(nameFromPath("claude-md/template.mdx")).toBe("claude-md")
  })

  test("languages come from the file name", () => {
    expect(languageFor("Dockerfile")).toBe("dockerfile")
    expect(languageFor(".env.example")).toBe("dotenv")
    expect(languageFor(".cursor/rules/project.mdc")).toBe("markdown")
    expect(languageFor(".github/workflows/ci.yml")).toBe("yaml")
    expect(languageFor("Caddyfile")).toBe("text")
  })

  test("a fence outlasts the backticks inside the file", () => {
    const content = "Run:\n\n```bash\nnpm test\n```\n"
    const block = fence(content, "markdown")
    expect(block.startsWith("````markdown\n")).toBe(true)
    expect(block.endsWith("\n````")).toBe(true)
  })

  test("Use template opens the app's editor with the template's name", () => {
    expect(templateEditorUrl("claude-md")).toEndWith("/new?template=claude-md")
  })

  test("structured data describes the code and the breadcrumb", () => {
    const template = templates[0]
    if (!template) throw new Error("No templates")
    const graph = templateStructuredData(template, readTemplateFiles(template))["@graph"]
    expect(graph.map((node) => node["@type"])).toEqual(["SoftwareSourceCode", "BreadcrumbList"])
  })
})

describe("template index", () => {
  test("lists every template in directory order with its files and visual", async () => {
    const response = getIndex()
    expect(response.headers.get("access-control-allow-origin")).toBe("*")
    const { templates: listed } = await response.json()
    expect(listed.map((entry: { name: string }) => entry.name)).toEqual(
      templates.map((template) => template.name),
    )
    for (const [index, template] of templates.entries()) {
      expect(listed[index]).toMatchObject({
        title: template.title,
        description: template.description,
        files: template.files,
        url: `${siteUrl}/templates/${template.name}`,
      })
      expect(listed[index].visual.src).toMatch(/^\/(logos|templates\/icons)\/[a-z-]+\.svg$/)
      const main = readTemplateFiles(template)[0]?.content ?? ""
      expect(listed[index].preview).toBe(main.split("\n").slice(0, 10).join("\n"))
    }
  })
})

describe("template twins", () => {
  test("the Markdown twin holds the answer, every file and the explanation", async () => {
    const response = await getMarkdown(
      new Request(`${siteUrl}/templates/claude-md.md`),
      params("claude-md"),
    )
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(response.headers.get("link")).toBe(`<${siteUrl}/templates/claude-md>; rel="canonical"`)
    const body = await response.text()
    expect(body.startsWith("# CLAUDE.md template\n")).toBe(true)
    expect(body).toContain("### CLAUDE.md")
    expect(body).toContain("## Which files load")
  })

  for (const template of templates) {
    test(`${template.name} exports the same files as JSON, Markdown and raw text`, async () => {
      const files = readTemplateFiles(template)
      const json = await getJson(
        new Request(`${siteUrl}/templates/${template.name}.json`),
        params(template.name),
      )
      expect(json.status).toBe(200)
      expect(json.headers.get("access-control-allow-origin")).toBe("*")
      expect(await json.json()).toMatchObject({
        title: template.title,
        files: files.map(({ path, content, language }) => ({ name: path, content, language })),
      })

      const markdown = await getMarkdown(
        new Request(`${siteUrl}/templates/${template.name}.md`),
        params(template.name),
      )
      expect(markdown.status).toBe(200)
      const body = await markdown.text()
      expect(body).toContain(templateEditorUrl(template.name))

      for (const file of files) {
        expect(body).toContain(`### ${file.path}\n\n${fence(file.content, file.language)}`)
        const raw = await getRaw(
          new Request(`${siteUrl}/templates/${template.name}/raw/${file.path}`),
          { params: Promise.resolve({ name: template.name, path: file.path.split("/") }) },
        )
        expect(raw.status).toBe(200)
        expect(await raw.text()).toBe(file.content)
      }
    })
  }
})
