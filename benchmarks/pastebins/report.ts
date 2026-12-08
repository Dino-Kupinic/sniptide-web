import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { median, round } from "./lib/stats"

// Turns results/selfhost.json and results/hosted.json into results/RESULTS.md, and into
// results/summary.json with the same tables as data, which the /benchmarks page reads. Each
// self-hosted figure is the median of that figure across rounds; each round's figure is itself a
// median or percentile of many requests.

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

type SummaryTable = {
  tools: { id: string; name: string }[]
  // Each row's key is its label in kebab case, so a reader can pick rows without parsing labels.
  rows: { key: string; label: string; cells: string[] }[]
}
// biome-ignore lint/suspicious/noExplicitAny: filled in below from the same values as RESULTS.md.
const summary: Record<string, any> = {}

const keyOf = (label: string) =>
  label
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

// A Markdown table for RESULTS.md, recorded in summary.json under `section` as well.
function table(section: string, ids: string[], headers: string[], rows: string[][]) {
  const data: SummaryTable = {
    tools: ids.map((id, i) => ({ id, name: headers[i + 1] as string })),
    rows: rows.map(([label, ...cells]) => ({
      key: keyOf(label as string),
      label: label as string,
      cells,
    })),
  }
  summary[section] = { ...summary[section], ...data }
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
  // The database container's share of a run, so the "app only" rows can leave it out. Tools without
  // a separate database have none, and their app figure is the whole stack.
  const dbOf = (tool: Json, run: Json, key: "idleMemoryByContainer" | "peakMemoryByContainer") =>
    tool.database ? Number(run[key]?.[tool.database.container]) || 0 : 0
  const appOnly = (tool: Json, pick: (run: Json) => number) => {
    const runs = tool.runs as Json[]
    return fmt(runs.length ? median(runs.map(pick)) : Number.NaN)
  }
  const appStart = (run: Json) => Number(run.appStartMs ?? run.coldStartMs)
  const appIdle = (tool: Json) => (run: Json) =>
    Number(run.idleMemoryMiB) - dbOf(tool, run, "idleMemoryByContainer")
  const appPeak = (tool: Json) => (run: Json) =>
    run.peakMemoryByContainer
      ? Object.entries(run.peakMemoryByContainer as Record<string, number>)
          .filter(([name]) => name !== tool.database?.container)
          .reduce((sum, [, value]) => sum + value, 0)
      : peakOf(run)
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
  summary.environment = {
    date: env.date,
    cpu: `${env.cpuCount}-CPU ${env.cpuModel}`,
    serverCpus: env.serverCpus,
    region: env.region,
    rounds: env.plan.rounds,
    concurrency: env.plan.concurrency,
    commit: env.commit,
    workflowRunId: env.workflowRunId,
    workflowRunUrl: env.workflowRunUrl,
  }
  lines.push("## Self-hosted, same machine", "")
  lines.push(
    table(
      "selfhost",
      tools.map(([id]) => id),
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
          ["Cold start to first response, whole stack (ms)", "coldStartMs"],
        ]),
        ["Cold start, app only (ms)", ...tools.map(([, t]) => appOnly(t, appStart))],
        ...rows([["Memory at idle, whole stack (MiB)", "idleMemoryMiB"]]),
        ["Memory at idle, app only (MiB)", ...tools.map(([, t]) => appOnly(t, appIdle(t)))],
        [
          "Peak memory under load, whole stack (MiB)",
          ...tools.map(([, t]) =>
            fmt((t.runs as Json[]).length ? median((t.runs as Json[]).map(peakOf)) : Number.NaN),
          ),
        ],
        ["Peak memory under load, app only (MiB)", ...tools.map(([, t]) => appOnly(t, appPeak(t)))],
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
  // Explains the "app only" rows for each tool that runs its own database server.
  for (const [, t] of tools.filter(([, tool]) => tool.database)) {
    const runs = t.runs as Json[]
    if (!runs.some((run) => Number.isFinite(run.databaseStartMs))) continue
    const db = t.database.name
    const others = tools.filter(([, other]) => !other.database).map(([, other]) => other.name)
    const list =
      others.length > 1 ? `${others.slice(0, -1).join(", ")} and ${others.at(-1)}` : others[0]
    const m = (pick: (run: Json) => number) => fmt(median(runs.map(pick)))
    summary.selfhost.database = {
      tool: t.name,
      name: db,
      coldStartMs: median(runs.map((r) => r.coldStartMs)),
      databaseStartMs: median(runs.map((r) => r.databaseStartMs)),
      appStartMs: median(runs.map(appStart)),
      databaseIdleMiB: median(runs.map((r) => dbOf(t, r, "idleMemoryByContainer"))),
      appIdleMiB: median(runs.map(appIdle(t))),
    }
    lines.push(
      `${t.name} runs ${db} in a second container, while ${list} keep their pastes in their own container, in files or an embedded database. Of ${t.name}'s ${m((r) => r.coldStartMs)} ms cold start, ${db} took ${m((r) => r.databaseStartMs)} ms to accept connections and the app took ${m(appStart)} ms after that, including its migrations. At idle, ${db} used ${m((r) => dbOf(t, r, "idleMemoryByContainer"))} MiB and the app ${m(appIdle(t))} MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but ${t.name} can't run without one.`,
      "",
    )
  }
  const notes = tools.filter(([, t]) => t.rawNote).map(([, t]) => `- ${t.name}: ${t.rawNote}`)
  if (notes.length) lines.push(...notes, "")
  const failures = Object.entries(selfhost.failures as Record<string, string[]>)
  summary.selfhost.failedRounds = Object.fromEntries(failures.map(([id, m]) => [id, m.length]))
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
    `Loaded from ${hosted.region} on ${hosted.date.slice(0, 10)}, ${entries[0]?.start.n ?? 5} loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.`,
    "",
  )
  // A page that answered with an error, such as a bot challenge, has no load time worth showing.
  const page = (p: Json, key: string, digits = 0) => {
    if (!p) return "no fixture"
    const refused = (p.statuses as (number | null)[]).filter((s) => s === null || s >= 400)
    return refused.length ? `refused (${refused.join(", ")})` : fmt(p[key], digits)
  }
  // How the CDN answered the measured requests, such as "HIT 5/5", from its cache header.
  const cacheCell = (p: Json) => {
    if (!p) return "no fixture"
    const counts = Object.entries((p.cacheStatuses ?? {}) as Record<string, number>)
    if (counts.length === 0) return "no header"
    const n = p.n ?? p.statuses?.length ?? counts.reduce((s, [, c]) => s + c, 0)
    return counts.map(([status, count]) => `${status} ${count}/${n}`).join(", ")
  }
  summary.hosted = { date: hosted.date, region: hosted.region, loads: entries[0]?.start.n ?? 5 }
  lines.push(
    table(
      "hosted",
      Object.keys(hosted.results),
      ["Measure", ...entries.map((e) => e.name)],
      [
        ["New paste page, LCP (ms)", ...entries.map((e) => page(e.start, "lcpMs"))],
        ["New paste page, transfer (KiB)", ...entries.map((e) => page(e.start, "transferKiB"))],
        ["New paste page, status", ...entries.map((e) => e.start.statuses.join(", "))],
        ["Share page, code visible (ms)", ...entries.map((e) => page(e.share, "codeVisibleMs"))],
        ["Share page, LCP (ms)", ...entries.map((e) => page(e.share, "lcpMs"))],
        ["Share page, transfer (KiB)", ...entries.map((e) => page(e.share, "transferKiB"))],
        ["Raw read, median (ms)", ...entries.map((e) => page(e.raw, "p50"))],
        ["Share page, CDN cache", ...entries.map((e) => cacheCell(e.share))],
        ["Raw read, CDN cache", ...entries.map((e) => cacheCell(e.raw))],
      ],
    ),
    "",
  )
}

writeFileSync(join(dir, "RESULTS.md"), `${lines.join("\n")}\n`)
writeFileSync(join(dir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`)
console.log(lines.join("\n"))
