import summary from "@/benchmarks/pastebins/results/summary.json"

// The pastebin benchmark's latest results, as benchmarks/pastebins/report.ts writes them. The
// /benchmarks page, the compare pages and the blog's numbers all come from this one file, and the
// same run's raw results sit next to it in the repository, so anyone can check a figure.

export const benchmarksPath = "/benchmarks"
export const benchmarkPostSlug = "pastebin-benchmark"
export const benchmarksDescription =
  "Sniptide measured against Gist, Pastebin, PrivateBin, Opengist, MicroBin, Hastebin and Pastes.io with one method, open source so anyone can rerun it."

const repo = "https://github.com/Dino-Kupinic/sniptide-web"
export const benchmarkSourceUrl = `${repo}/tree/main/benchmarks/pastebins`
export const benchmarkFileUrl = (file: string) => `${repo}/blob/main/benchmarks/pastebins/${file}`
export const benchmarkWorkflowUrl = `${repo}/actions/workflows/benchmark.yml`

export type BenchmarkTable = {
  tools: { id: string; name: string }[]
  rows: { key: string; label: string; cells: string[] }[]
}

type Summary = {
  environment: {
    date: string
    cpu: string
    serverCpus: string
    region: string
    rounds: number
    concurrency: number
    commit: string
    workflowRunId: string | null
    workflowRunUrl: string | null
  }
  selfhost: BenchmarkTable & {
    database?: {
      tool: string
      name: string
      coldStartMs: number
      databaseStartMs: number
      appStartMs: number
      databaseIdleMiB: number
      appIdleMiB: number
    }
    failedRounds?: Record<string, number>
  }
  hosted: BenchmarkTable & { date: string; region: string; loads: number }
}

export const benchmark = summary as Summary

// The day the latest run measured, as YYYY-MM-DD.
export const benchmarkDate = benchmark.environment.date.slice(0, 10)

export function formatBenchmarkDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

// One figure as the report printed it, such as "179" or "refused (403)".
export function benchmarkCell(table: BenchmarkTable, key: string, toolId: string) {
  const column = table.tools.findIndex((tool) => tool.id === toolId)
  const row = table.rows.find((r) => r.key === key)
  if (column < 0 || !row) throw new Error(`No benchmark figure for ${key} and ${toolId}`)
  return row.cells[column] as string
}

// A smaller table with chosen rows under new labels, and optionally only some tools' columns.
export function benchmarkRows(
  table: BenchmarkTable,
  rows: [key: string, label: string][],
  toolIds?: string[],
): BenchmarkTable {
  const tools = toolIds ? table.tools.filter((tool) => toolIds.includes(tool.id)) : table.tools
  return {
    tools,
    rows: rows.map(([key, label]) => ({
      key,
      label,
      cells: tools.map((tool) => benchmarkCell(table, key, tool.id)),
    })),
  }
}

export function inBenchmark(table: BenchmarkTable, toolId: string) {
  return table.tools.some((tool) => tool.id === toolId)
}

const hostedRows: [key: string, label: string][] = [
  ["share-page-code-visible", "Share page, code visible (ms)"],
  ["share-page-lcp", "Share page, largest contentful paint (ms)"],
  ["share-page-transfer", "Share page, transfer (KiB)"],
  ["raw-read-median", "Raw read, median (ms)"],
]

const selfhostRows: [key: string, label: string][] = [
  ["share-pages-per-second-at-32-concurrent", "Share pages per second at 32 concurrent"],
  ["raw-read-median", "Raw read, median (ms)"],
  ["cold-start-to-first-response-whole-stack", "Cold start to first response (ms)"],
  ["memory-at-idle-whole-stack", "Memory at idle (MiB)"],
  ["image-size-uncompressed-with-any-database", "Image size with any database (MiB)"],
]

// Sniptide next to one competitor on a comparison page. A tool that runs on your own server is
// compared on the self-hosted run, and a hosted-only service on the hosted run, so the figures
// describe the way people use each tool. Returns null for a tool the benchmark doesn't cover.
export function compareBenchmark(competitorId: string) {
  const date = formatBenchmarkDate(benchmarkDate)
  if (inBenchmark(benchmark.selfhost, competitorId)) {
    return {
      table: benchmarkRows(benchmark.selfhost, selfhostRows, ["sniptide", competitorId]),
      intro: `Both tools ran alone on the same two CPUs with 2 GiB of memory on ${date}, and the figures are medians of ${benchmark.environment.rounds} rounds. Sniptide's figures include its PostgreSQL database.`,
      caption: "Lower is better, except for share pages per second.",
    }
  }
  if (inBenchmark(benchmark.hosted, competitorId)) {
    return {
      table: benchmarkRows(benchmark.hosted, hostedRows, ["sniptide", competitorId]),
      intro: `Both services were loaded in a browser from a GitHub runner in the United States on ${date}, with each CDN cache warm. These figures mostly reflect each service's hosting and network, and they don't say how fast the software is.`,
      caption: "Lower is better in every row.",
    }
  }
  return null
}
