import { readFileSync } from "node:fs"
import { join } from "node:path"

import { applyMdxPreset } from "fumadocs-mdx/config"
import { defineCollections } from "fumadocs-mdx/macro"

import { codeTheme } from "@/lib/code-theme"
import {
  languageFor,
  nameFromPath,
  sortTemplates,
  type TemplateFile,
  type TemplateMeta,
  templateSchema,
} from "@/lib/templates"

export const templatesDir = "content/templates"

const collection = defineCollections({
  type: "doc",
  dir: "content/templates",
  files: ["*/template.mdx"],
  schema: templateSchema,
  postprocess: { includeProcessedMarkdown: true },
  mdxOptions: applyMdxPreset({
    rehypeCodeOptions: { themes: { light: codeTheme, dark: codeTheme } },
  }),
})

type Entry = (typeof collection.entries)[number]
export type Template = TemplateMeta & { entry: Entry }

const allTemplates: Template[] = sortTemplates(
  collection.entries.map((entry) => ({
    ...templateSchema.parse(entry),
    name: nameFromPath(entry.info.path),
    entry,
  })),
)

export function getTemplates(): Template[] {
  return allTemplates
}

export function getTemplate(name: string): Template | undefined {
  return allTemplates.find((template) => template.name === name)
}

export function readTemplateFiles(template: Pick<TemplateMeta, "name" | "files">): TemplateFile[] {
  return template.files.map((path) => ({
    path,
    language: languageFor(path),
    content: readFileSync(join(process.cwd(), templatesDir, template.name, "files", path), "utf8"),
  }))
}

export function relatedTemplates(template: Pick<TemplateMeta, "related">): Template[] {
  return template.related.flatMap((name) => getTemplate(name) ?? [])
}
