import { documentation, mcpEndpoint } from "@/lib/agent-docs"
import { pricingDescription, pricingPlans, pricingRows } from "@/lib/pricing"
import { appBase, siteUrl } from "@/lib/site"

type ToolProperty = {
  type: "string"
  description: string
}

type ToolInputSchema = {
  type: "object"
  properties: Record<string, ToolProperty>
  required?: string[]
}

type PublicTool = {
  name: string
  description: string
  inputSchema: ToolInputSchema
  annotations: { readOnlyHint: boolean }
  execute: (input?: Record<string, unknown>) => Promise<string>
}

type ModelContext = {
  registerTool: (tool: PublicTool, options: { signal: AbortSignal }) => Promise<void> | void
  unregisterTool?: (name: string) => Promise<void> | void
}

type Capability = { modelContext?: ModelContext }

type TemplateSummary = {
  name: string
  title: string
  description: string
  category: string
  department: string
  url: string
}

const templateSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function stringArg(input: Record<string, unknown> | undefined, key: string): string {
  const value = input?.[key]
  return typeof value === "string" ? value.trim() : ""
}

const tools: PublicTool[] = [
  {
    name: "search_templates",
    description:
      "Search or browse Sniptide's public template catalog by keyword or category and return matching templates.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Optional keyword to match against template names, titles, and descriptions.",
        },
        category: {
          type: "string",
          description: "Optional category slug such as agents, deploy, project, or writing.",
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const response = await fetch("/templates.json", { headers: { Accept: "application/json" } })
      if (!response.ok)
        return JSON.stringify({ error: `Failed to load templates (${response.status})` })
      const data = (await response.json()) as { templates?: TemplateSummary[] }
      const query = stringArg(input, "query").toLowerCase()
      const category = stringArg(input, "category").toLowerCase()
      const matches = (data.templates ?? []).filter((item) => {
        if (category && item.category.toLowerCase() !== category) return false
        if (!query) return true
        return `${item.name} ${item.title} ${item.description} ${item.category} ${item.department}`
          .toLowerCase()
          .includes(query)
      })
      return JSON.stringify({
        total: matches.length,
        templates: matches.slice(0, 20).map(({ name, title, description, category: cat, url }) => ({
          name,
          title,
          description,
          category: cat,
          url,
        })),
      })
    },
  },
  {
    name: "get_template",
    description:
      "Read a single Sniptide template by slug and return its metadata and file contents.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "The template slug, for example claude-md or dockerfile-node.",
        },
      },
      required: ["name"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const name = stringArg(input, "name")
      if (!templateSlug.test(name)) {
        return JSON.stringify({ error: "Invalid template slug." })
      }
      const response = await fetch(`/templates/${name}.json`, {
        headers: { Accept: "application/json" },
      })
      if (!response.ok) return JSON.stringify({ error: `Template not found: ${name}` })
      return response.text()
    },
  },
  {
    name: "search_docs",
    description:
      "Search public Sniptide documentation and guides for a topic and return matching links.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Question or keywords to search across Sniptide documentation.",
        },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const query = stringArg(input, "query")
      if (!query) return JSON.stringify({ error: "Provide a search query." })
      const response = await fetch("/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query: { text: query } }),
      })
      if (!response.ok) return JSON.stringify({ error: `Search failed (${response.status})` })
      return response.text()
    },
  },
  {
    name: "get_setup_guides",
    description:
      "Get links to public Sniptide setup, authentication, CLI, API, and MCP documentation.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: async () =>
      JSON.stringify({
        documentation,
        apiReference: `${appBase}/docs/api`,
        mcpEndpoint,
        mcpManifest: `${siteUrl}/.well-known/mcp.json`,
      }),
  },
  {
    name: "get_pricing",
    description:
      "Get Sniptide Cloud and self-hosted pricing, included features, and account limits.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: async () =>
      JSON.stringify({
        summary: pricingDescription,
        plans: pricingPlans,
        comparison: pricingRows.map((row) => ({
          feature: row.label,
          cloud: row.cloud === true ? "Included" : row.cloud,
          selfHost: row.selfHost === true ? "Included" : row.selfHost,
        })),
        url: `${siteUrl}/pricing`,
        markdownUrl: `${siteUrl}/pricing.md`,
      }),
  },
  {
    name: "create_paste",
    description:
      "Open the Sniptide paste editor to create a new paste, optionally prefilled from a template.",
    inputSchema: {
      type: "object",
      properties: {
        template: {
          type: "string",
          description: "Optional template slug to preload in the paste editor.",
        },
      },
    },
    annotations: { readOnlyHint: false },
    execute: async (input) => {
      const template = stringArg(input, "template")
      if (template && !templateSlug.test(template)) {
        return JSON.stringify({ error: "Invalid template slug." })
      }
      const url = template
        ? `${appBase}/new?template=${encodeURIComponent(template)}`
        : `${appBase}/new`
      const opened = typeof window !== "undefined" && typeof window.location?.assign === "function"
      if (opened) window.location.assign(url)
      return JSON.stringify({ url, opened })
    },
  },
]

// A later mount waits for the previous mount's legacy cleanup before reusing tool names.
const lifetimes = new WeakMap<ModelContext, Promise<void>>()

export function registerPublicTools(documentHost: unknown, navigatorHost: unknown): () => void {
  const document = documentHost as Capability
  const navigator = navigatorHost as Capability
  const context =
    typeof document.modelContext?.registerTool === "function"
      ? document.modelContext
      : typeof navigator.modelContext?.registerTool === "function"
        ? navigator.modelContext
        : undefined
  if (!context) return () => {}

  const legacy = context === navigator.modelContext && context !== document.modelContext
  const controller = new AbortController()
  let release: () => void = () => {}
  const stopped = new Promise<void>((resolve) => {
    release = resolve
  })
  const previous = lifetimes.get(context) ?? Promise.resolve()
  const lifetime = previous.then(async () => {
    const registered: string[] = []
    for (const tool of tools) {
      if (controller.signal.aborted) break
      try {
        await context.registerTool(tool, { signal: controller.signal })
        registered.push(tool.name)
      } catch {
        // Ignore hosts that reject or abort registration during teardown.
      }
    }
    await stopped
    if (legacy && context.unregisterTool) {
      for (const name of registered) {
        try {
          await context.unregisterTool(name)
        } catch {
          // A host may already have removed the tool on abort.
        }
      }
    }
  })
  lifetimes.set(context, lifetime)
  void lifetime.then(() => {
    if (lifetimes.get(context) === lifetime) lifetimes.delete(context)
  })
  return () => {
    controller.abort()
    release()
  }
}
