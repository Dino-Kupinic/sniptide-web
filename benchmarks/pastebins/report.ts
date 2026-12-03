import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { median, round } from "./lib/stats"

// Turns results/selfhost.json and results/hosted.json into results/RESULTS.md. Each self-hosted
// figure is the median of that figure across rounds; each round's figure is itself a median or
// percentile of many requests.

const dir = join(import.meta.dir, "results")
const read = (name: string) =>
  existsSync(join(dir, name)) ? JSON.parse(readFileSync(join(dir, name), "utf8")) : null

// biome-ignore lint/suspicious/noExplicitAny: the results files are this runner's own output.
type Json = any

const get = (value: Json, path: string): number | undefined =>
  path.split(".").reduce((v, key) => (v == null ? undefined : v[key]), value)

function across(runs: Json[], path: string) {
  const values = runs.map((r) => get(r, path)).filter((v): v is number => Number.isFinite(v))
  return values.length ? median(values) : Number.NaN
}

const fmt = (value: number, digits = 0) =>
  Number.isFinite(value) ? round(value, digits).toLocaleString("en-US") : "n/a"

function table(headers: string[], rows: string[][]) {
  const align = headers.map((_, i) => (i === 0 ? "---" : "---:"))
  return [headers, align, ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n")
}

const lines: string[] = []
const selfhost = read("selfhost.json")
if (selfhost) {
  const env = selfhost.environment
  const tools = Object.entries(selfhost.tools as Record<string, Json>)
  const metric = (path: string, digits = 0) =>
    tools.map(([, t]) => fmt(across(t.runs, path), digits))
  const rows = (spec: [string, string, number?][]) =>
    spec.map(([label, path, digits]) => [label, ...metric(path, digits)])
  const names = tools.map(([, t]) => t.name)

  const runRef = env.workflowRunUrl
    ? `, [workflow run ${env.workflowRunId}](${env.workflowRunUrl})`
    : ""
  const peakOf = (run: Json) =>
    Number.isFinite(run.peakMemoryMiB)
      ? run.peakMemoryMiB
      : Math.max(
          Number(run.idleMemoryMiB) || 0,
          Number(run.rawThroughput?.peakMemoryMiB) || 0,
          Number(run.pageThroughput?.peakMemoryMiB) || 0,
        )
  const loadErrorPct = (run: Json) => {
    const rawTotal = Number(run.rawThroughput?.requests) || 0
    const rawOk = Number(run.rawThroughput?.statuses?.["200"]) || 0
    const pageTotal = Number(run.pageThroughput?.requests) || 0
    const pageOk = Number(run.pageThroughput?.statuses?.["200"]) || 0
    const total = rawTotal + pageTotal
    const failed = Math.max(0, rawTotal - rawOk) + Math.max(0, pageTotal - pageOk)
    return total > 0 ? (failed / total) * 100 : 0
  }

  lines.push("# Pastebin benchmark results", "")
  lines.push(
    `Run on ${env.date.slice(0, 10)} on a ${env.cpuCount}-CPU ${env.cpuModel} (${env.runner}, ${env.region}). Each tool ran alone with CPUs ${env.serverCpus} and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across ${env.plan.rounds} rounds. Commit ${String(env.commit).slice(0, 7)}${runRef}.`,
    "",
  )
  lines.push("## Self-hosted, same machine", "")
  lines.push(
    table(
      ["Measure", ...names],
      [
        ["Storage", ...tools.map(([, t]) => String(t.storage ?? "n/a"))],
        ...rows([
          ["Create a paste, median (ms)", "create.p50", 1],
          ["Create a paste, p95 (ms)", "create.p95", 1],
          ["Raw read, median (ms)", "rawRead.p50", 2],
          ["Raw read, p95 (ms)", "rawRead.p95", 2],
          ["Share page HTML, median (ms)", "pageHtml.p50", 1],
          [
            `Raw reads per second at ${env.plan.concurrency} concurrent`,
            "rawThroughput.okPerSecond",
          ],
          [
            `Share pages per second at ${env.plan.concurrency} concurrent`,
            "pageThroughput.okPerSecond",
          ],
          ["Share page p99 under load (ms)", "pageThroughput.latency.p99"],
          ["Code visible in a browser (ms)", "browser.codeVisibleMs"],
          ["Largest contentful paint (ms)", "browser.lcpMs"],
          ["Share page transfer, cold cache (KiB)", "browser.transferKiB"],
          ["Share page requests", "browser.requests"],
          ["Cold start to first response (ms)", "coldStartMs"],
          ["Memory at idle (MiB)", "idleMemoryMiB"],
        ]),
        [
          "Peak memory under load (MiB)",
          ...tools.map(([, t]) =>
            fmt((t.runs as Json[]).length ? median((t.runs as Json[]).map(peakOf)) : Number.NaN),
          ),
        ],
        [
          "Image size, uncompressed with any database (MiB)",
          ...tools.map(([, t]) =>
            fmt((t.images as Json[]).reduce((sum, image) => sum + image.sizeMiB, 0)),
          ),
        ],
        [
          "Errors under load",
          ...tools.map(([id, t]) => {
            const pct = fmt(
              (t.runs as Json[]).length ? median((t.runs as Json[]).map(loadErrorPct)) : Number.NaN,
              2,
            ).concat(" %")
            const failedRounds = ((selfhost.failures as Record<string, string[]>)[id] ?? []).length
            return failedRounds > 0 ? `${pct} (${failedRounds}/${env.plan.rounds} failed)` : pct
          }),
        ],
      ],
    ),
    "",
  )
  const notes = tools.filter(([, t]) => t.rawNote).map(([, t]) => `- ${t.name}: ${t.rawNote}`)
  if (notes.length) lines.push(...notes, "")
  const failures = Object.entries(selfhost.failures as Record<string, string[]>)
  if (failures.length) {
    lines.push("Failed rounds:", "")
    for (const [id, messages] of failures) lines.push(`- ${id}: ${messages.join("; ")}`)
    lines.push("")
  }
  lines.push("Images:", "")
  for (const [, t] of tools) {
    for (const image of t.images as Json[]) lines.push(`- ${t.name}: \`${image.digest}\``)
  }
  lines.push("")
}

const hosted = read("hosted.json")
if (hosted) {
  const entries = Object.values(hosted.results as Record<string, Json>)
  lines.push("## Hosted services, one network path", "")
  lines.push(
    `Loaded from ${hosted.region} on ${hosted.date.slice(0, 10)}, ${entries[0]?.start.n ?? 5} cold loads per page.`,
    "",
  )
  // A page that answered with an error, such as a bot challenge, has no load time worth showing.
  const page = (p: Json, key: string, digits = 0) => {
    if (!p) return "no fixture"
    const refused = (p.statuses as (number | null)[]).filter((s) => s === null || s >= 400)
    return refused.length ? `refused (${refused.join(", ")})` : fmt(p[key], digits)
  }
  lines.push(
    table(
      ["Measure", ...entries.map((e) => e.name)],
      [
        ["New paste page, LCP (ms)", ...entries.map((e) => page(e.start, "lcpMs"))],
        ["New paste page, transfer (KiB)", ...entries.map((e) => page(e.start, "transferKiB"))],
        ["New paste page, status", ...entries.map((e) => e.start.statuses.join(", "))],
        ["Share page, code visible (ms)", ...entries.map((e) => page(e.share, "codeVisibleMs"))],
        ["Share page, LCP (ms)", ...entries.map((e) => page(e.share, "lcpMs"))],
        ["Share page, transfer (KiB)", ...entries.map((e) => page(e.share, "transferKiB"))],
        ["Raw read, median (ms)", ...entries.map((e) => page(e.raw, "p50"))],
      ],
    ),
    "",
  )
}

writeFileSync(join(dir, "RESULTS.md"), `${lines.join("\n")}\n`)
console.log(lines.join("\n"))
