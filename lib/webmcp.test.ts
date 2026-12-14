import { describe, expect, test } from "bun:test"

import { registerPublicTools } from "./webmcp"

type Tool = {
  name: string
  description: string
  inputSchema: { type: "object"; properties: Record<string, { type: string; description: string }> }
  annotations: { readOnlyHint: boolean }
  execute: (input?: Record<string, unknown>) => Promise<string>
}

const tick = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })

const expectedToolNames = [
  "search_templates",
  "get_template",
  "search_docs",
  "get_setup_guides",
  "get_pricing",
  "create_paste",
]

describe("public WebMCP tools", () => {
  test("prefers document, registers verb-led tools with matching hints, and aborts on cleanup", async () => {
    const tools: Tool[] = []
    const signals: AbortSignal[] = []
    let fallbackCalls = 0
    const cleanup = registerPublicTools(
      {
        modelContext: {
          registerTool: (tool: Tool, { signal }: { signal: AbortSignal }) => {
            tools.push(tool)
            signals.push(signal)
          },
        },
      },
      {
        modelContext: {
          registerTool: () => {
            fallbackCalls++
          },
        },
      },
    )
    await tick()
    expect(fallbackCalls).toBe(0)
    expect(tools.map((tool) => tool.name)).toEqual(expectedToolNames)
    for (const tool of tools) {
      expect(tool.inputSchema.type).toBe("object")
      for (const prop of Object.values(tool.inputSchema.properties)) {
        expect(prop.description.length).toBeGreaterThan(0)
      }
    }

    const byName = new Map(tools.map((tool) => [tool.name, tool]))
    expect(byName.get("search_templates")?.annotations.readOnlyHint).toBe(true)
    expect(byName.get("get_template")?.annotations.readOnlyHint).toBe(true)
    expect(byName.get("search_docs")?.annotations.readOnlyHint).toBe(true)
    expect(byName.get("get_setup_guides")?.annotations.readOnlyHint).toBe(true)
    expect(byName.get("get_pricing")?.annotations.readOnlyHint).toBe(true)
    expect(byName.get("create_paste")?.annotations.readOnlyHint).toBe(false)

    const setup = JSON.parse((await byName.get("get_setup_guides")?.execute()) ?? "null")
    expect(JSON.stringify(setup)).toContain("https://app.sniptide.com/docs/api")
    expect(JSON.stringify(setup)).toContain("https://docs.sniptide.com/oauth")
    expect(setup.mcpEndpoint).toBe("https://app.sniptide.com/api/mcp")
    expect(setup.mcpManifest).toBe("https://sniptide.com/.well-known/mcp.json")

    const pricing = JSON.parse((await byName.get("get_pricing")?.execute()) ?? "null")
    expect(pricing.url).toBe("https://sniptide.com/pricing")
    expect(pricing.markdownUrl).toBe("https://sniptide.com/pricing.md")
    expect(pricing.plans).toHaveLength(2)

    const paste = JSON.parse(
      (await byName.get("create_paste")?.execute({ template: "claude-md" })) ?? "null",
    )
    expect(paste.url).toBe("https://app.sniptide.com/new?template=claude-md")

    const invalid = JSON.parse(
      (await byName.get("get_template")?.execute({ name: "../bad" })) ?? "null",
    )
    expect(invalid.error).toContain("Invalid template slug")

    cleanup()
    expect(signals.every((signal) => signal.aborted)).toBe(true)
  })

  test("falls back to navigator and serializes delayed legacy cleanup across remounts", async () => {
    const active = new Set<string>()
    let finishFirst: () => void = () => {}
    let first = true
    const context = {
      registerTool: async (tool: Tool) => {
        if (first) {
          first = false
          await new Promise<void>((resolve) => {
            finishFirst = resolve
          })
        }
        active.add(tool.name)
      },
      unregisterTool: (name: string) => {
        active.delete(name)
      },
    }
    const stopFirst = registerPublicTools({}, { modelContext: context })
    await tick()
    stopFirst()
    const stopSecond = registerPublicTools({}, { modelContext: context })
    finishFirst()
    await tick()
    expect([...active].sort()).toEqual([...expectedToolNames].sort())
    stopSecond()
    await tick()
    expect(active.size).toBe(0)
  })

  test("unsupported hosts and rejected registrations are harmless", async () => {
    registerPublicTools({}, {})()
    let calls = 0
    const cleanup = registerPublicTools(
      {
        modelContext: {
          registerTool: async () => {
            calls++
            throw new Error("unsupported")
          },
        },
      },
      {},
    )
    await tick()
    expect(calls).toBe(expectedToolNames.length)
    cleanup()
    await tick()
  })
})
