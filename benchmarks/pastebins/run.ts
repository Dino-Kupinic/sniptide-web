import { mkdir, writeFile } from "node:fs/promises"
import { cpus } from "node:os"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { $ } from "bun"
import { hastebin } from "./adapters/hastebin"
import { microbin } from "./adapters/microbin"
import { opengist } from "./adapters/opengist"
import { privatebin } from "./adapters/privatebin"
import { sniptide } from "./adapters/sniptide"
import type { Adapter, Paste } from "./adapters/types"
import { launch, type PageSample, samplePage } from "./lib/browser"
import {
  composeBuild,
  composeDown,
  composePull,
  composeUp,
  images,
  type Memory,
  memory,
  peakMemory,
} from "./lib/docker"
import { nextVisitor, timedFetch, waitForHttp } from "./lib/http"
import { closedLoop } from "./lib/load"
import { median, round, summarize } from "./lib/stats"
import { MARKER } from "./snippet"

// Runs every self-hostable tool from the comparison pages on the same machine, one at a time,
// with the same CPU and memory limits, and measures the same things for each. See README.md.

const factories: Record<string, () => Adapter> = {
  sniptide,
  privatebin,
  opengist,
  microbin,
  hastebin,
}

const { values } = parseArgs({
  options: {
    rounds: { type: "string", default: "3" },
    only: { type: "string" },
    quick: { type: "boolean", default: false },
    out: { type: "string", default: join(import.meta.dir, "results") },
  },
})

const rounds = Number(values.rounds)
const ids = values.only ? values.only.split(",") : Object.keys(factories)
// --quick shrinks every sample so a change to the runner can be checked in a minute.
const plan = values.quick
  ? { warm: 3, creates: 10, reads: 30, pages: 10, loadSeconds: 3, browser: 2 }
  : { warm: 10, creates: 100, reads: 300, pages: 50, loadSeconds: 20, browser: 10 }
const CONCURRENCY = 32

async function sequential(count: number, run: (i: number) => Promise<{ ms: number }>) {
  const samples: number[] = []
  for (let i = 0; i < count; i++) samples.push((await run(i)).ms)
  return summarize(samples)
}

async function readAll(urls: string[], count: number, headers: Record<string, string> = {}) {
  let failures = 0
  const summary = await sequential(count, async (i) => {
    const result = await timedFetch(urls[i % urls.length] as string, {
      headers: { ...headers, ...nextVisitor() },
    })
    if (result.status !== 200) failures++
    return result
  })
  return { ...summary, failures }
}

function summarizePages(samples: PageSample[]) {
  const ok = samples.filter((s) => !s.error && s.codeVisibleMs !== null)
  const pick = (key: keyof PageSample) =>
    ok.map((s) => s[key]).filter((v): v is number => typeof v === "number")
  return {
    n: samples.length,
    failures: samples.length - ok.length,
    errors: [...new Set(samples.map((s) => s.error).filter(Boolean))],
    codeVisibleMs: median(pick("codeVisibleMs")),
    fcpMs: median(pick("fcpMs")),
    lcpMs: median(pick("lcpMs")),
    loadMs: median(pick("loadMs")),
    transferKiB: median(pick("transferKiB")),
    requests: median(pick("requests")),
  }
}

async function measure(adapter: Adapter, browser: Awaited<ReturnType<typeof launch>>) {
  await composeDown(adapter.id)
  const started = performance.now()
  // A separate database starts on its own first, so its start time can be told apart from the
  // app's. The app's compose file waits for the database's health check either way.
  let databaseStartMs: number | null = null
  if (adapter.database) {
    await composeUp(adapter.id, [adapter.database.container], true)
    databaseStartMs = round(performance.now() - started, 0)
  }
  await composeUp(adapter.id)
  await waitForHttp(adapter.readyUrl, 180_000)
  const coldStartMs = round(performance.now() - started, 0)
  await adapter.setup?.()

  const pastes: Paste[] = []
  for (let i = 0; i < plan.warm; i++) pastes.push(await adapter.create())
  const rawHeaders = adapter.rawHeaders ?? {}
  await readAll(
    pastes.map((p) => p.rawUrl),
    plan.warm * 5,
    rawHeaders,
  )
  await readAll(
    pastes.map((p) => p.pageUrl),
    plan.warm,
  )
  await Bun.sleep(5000)
  const idle = await memory(adapter.id)

  const create = await sequential(plan.creates, async () => {
    const prepared = await adapter.prepareCreate?.()
    const start = performance.now()
    pastes.push(await adapter.create(prepared))
    return { ms: performance.now() - start }
  })
  const rawUrls = pastes.map((p) => p.rawUrl)
  const pageUrls = pastes.map((p) => p.pageUrl)
  const rawRead = await readAll(rawUrls, plan.reads, rawHeaders)
  const pageHtml = await readAll(pageUrls, plan.pages)

  const rawLoadRun = closedLoop(rawUrls, CONCURRENCY, plan.loadSeconds * 1000, rawHeaders)
  const rawPeak = peakMemory(adapter.id, rawLoadRun)
  const rawThroughput = { ...(await rawLoadRun), peakMemoryMiB: (await rawPeak).total }
  const rawPeakMemory = await rawPeak

  const pageLoadRun = closedLoop(pageUrls, CONCURRENCY, plan.loadSeconds * 1000)
  const pagePeak = peakMemory(adapter.id, pageLoadRun)
  const pageThroughput = { ...(await pageLoadRun), peakMemoryMiB: (await pagePeak).total }
  const pagePeakMemory = await pagePeak

  const samples: PageSample[] = []
  for (let i = 0; i < plan.browser; i++) {
    samples.push(await samplePage(browser, pageUrls[i % pageUrls.length] as string, MARKER))
  }
  const sizeOfPaste = await timedFetch(rawUrls[0] as string, { headers: rawHeaders })

  const peakByContainer = (samples: Memory[]) => {
    const peak: Record<string, number> = {}
    for (const sample of samples) {
      for (const [name, value] of Object.entries(sample.byContainer)) {
        peak[name] = Math.max(peak[name] ?? 0, value)
      }
    }
    return peak
  }
  const result = {
    coldStartMs,
    databaseStartMs,
    appStartMs: databaseStartMs === null ? coldStartMs : coldStartMs - databaseStartMs,
    idleMemoryMiB: idle.total,
    idleMemoryByContainer: idle.byContainer,
    peakMemoryMiB: Math.max(idle.total, rawPeakMemory.total, pagePeakMemory.total),
    peakMemoryByContainer: peakByContainer([idle, rawPeakMemory, pagePeakMemory]),
    create,
    rawRead: { ...rawRead, bytes: sizeOfPaste.bytes },
    pageHtml,
    rawThroughput,
    pageThroughput,
    browser: summarizePages(samples),
    browserSamples: samples,
  }
  console.log(
    `  create ${create.p50} ms, raw ${rawRead.p50} ms, raw load ${JSON.stringify(rawThroughput.statuses)}, page load ${JSON.stringify(pageThroughput.statuses)}, browser failures ${result.browser.failures} ${result.browser.errors.join("; ")}`,
  )
  await composeDown(adapter.id)
  return result
}

async function main() {
  const serverCpus = process.env.BENCH_SERVER_CPUS ?? "0,1"
  const runId = process.env.GITHUB_RUN_ID
  const repo = process.env.GITHUB_REPOSITORY
  const environment = {
    date: new Date().toISOString(),
    cpuModel: cpus()[0]?.model ?? "unknown",
    cpuCount: cpus().length,
    serverCpus,
    runner: process.env.RUNNER_NAME ?? "local",
    region: process.env.BENCH_REGION ?? "unknown",
    commit: process.env.GITHUB_SHA ?? (await $`git rev-parse HEAD`.quiet().nothrow().text()).trim(),
    workflowRunId: runId ?? null,
    workflowRunUrl: runId && repo ? `https://github.com/${repo}/actions/runs/${runId}` : null,
    bun: Bun.version,
    docker: (await $`docker version --format ${"{{.Server.Version}}"}`.quiet().text()).trim(),
    plan: { ...plan, concurrency: CONCURRENCY, rounds },
  }
  console.log(JSON.stringify(environment, null, 2))

  for (const id of ids) {
    if (id === "hastebin") await composeBuild(id)
    else await composePull(id)
  }
  const imageInfo = Object.fromEntries(
    await Promise.all(ids.map(async (id) => [id, await images(id)])),
  )

  const browser = await launch()
  const runs: Record<string, unknown[]> = Object.fromEntries(ids.map((id) => [id, []]))
  const failures: Record<string, string[]> = {}
  for (let round = 0; round < rounds; round++) {
    // Rotate the order each round, so no tool always runs first or last.
    const order = ids.map((_, i) => ids[(i + round) % ids.length] as string)
    for (const id of order) {
      const adapter = (factories[id] as () => Adapter)()
      console.log(`round ${round + 1}/${rounds}: ${adapter.name}`)
      try {
        runs[id]?.push(await measure(adapter, browser))
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.error(`  ${adapter.name} failed: ${message}`)
        failures[id] = [...(failures[id] ?? []), message]
        await $`docker compose -p bench-${id} logs --tail 80`.nothrow()
        await composeDown(id)
      }
    }
  }
  await browser.close()

  const result = {
    environment,
    tools: Object.fromEntries(
      ids.map((id) => {
        const adapter = (factories[id] as () => Adapter)()
        return [
          id,
          {
            name: adapter.name,
            storage: adapter.storage,
            database: adapter.database ?? null,
            rawNote: adapter.rawNote,
            images: imageInfo[id],
            runs: runs[id],
          },
        ]
      }),
    ),
    failures,
  }
  await mkdir(values.out as string, { recursive: true })
  const file = join(values.out as string, "selfhost.json")
  await writeFile(file, `${JSON.stringify(result, null, 2)}\n`)
  console.log(`wrote ${file}`)
}

await main()
