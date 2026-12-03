import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import hosted from "./hosted.json"
import { launch, type PageSample, samplePage } from "./lib/browser"
import { timedFetch } from "./lib/http"
import { median, summarize } from "./lib/stats"
import { MARKER } from "./snippet"

// Loads each hosted service's pages from one machine, so they share a network path. The request
// rate stays at what one person clicking around would cause: a few page loads and raw reads per
// service, seconds apart. Nothing is created on these services by this script.

const PAGE_SAMPLES = 5
const RAW_SAMPLES = 20
const PAUSE_MS = 2000
const RAW_PAUSE_MS = 500

interface Target {
  id: string
  name: string
  startUrl: string
  fixture: { pageUrl: string; rawUrl: string } | null
}

function summarizePages(samples: PageSample[]) {
  const ok = samples.filter((s) => !s.error)
  const pick = (key: keyof PageSample) =>
    ok.map((s) => s[key]).filter((v): v is number => typeof v === "number")
  return {
    n: samples.length,
    failures: samples.length - ok.length,
    statuses: [...new Set(samples.map((s) => s.status))],
    errors: [...new Set(samples.map((s) => s.error).filter(Boolean))],
    codeVisibleMs: median(pick("codeVisibleMs")),
    fcpMs: median(pick("fcpMs")),
    lcpMs: median(pick("lcpMs")),
    loadMs: median(pick("loadMs")),
    transferKiB: median(pick("transferKiB")),
    requests: median(pick("requests")),
  }
}

async function pages(
  browser: Awaited<ReturnType<typeof launch>>,
  url: string,
  marker: string | null,
) {
  const samples: PageSample[] = []
  for (let i = 0; i < PAGE_SAMPLES; i++) {
    samples.push(await samplePage(browser, url, marker))
    await Bun.sleep(PAUSE_MS)
  }
  return { url, ...summarizePages(samples), samples }
}

async function raw(url: string) {
  const times: number[] = []
  const statuses: number[] = []
  let bytes = 0
  for (let i = 0; i < RAW_SAMPLES; i++) {
    const result = await timedFetch(url, { headers: { "user-agent": "sniptide-benchmark" } })
    times.push(result.ms)
    statuses.push(result.status)
    bytes = result.bytes
    await Bun.sleep(RAW_PAUSE_MS)
  }
  return { url, statuses: [...new Set(statuses)], bytes, ...summarize(times) }
}

const browser = await launch()
const results: Record<string, unknown> = {}
for (const target of hosted.targets as Target[]) {
  console.log(`hosted: ${target.name}`)
  results[target.id] = {
    name: target.name,
    start: await pages(browser, target.startUrl, null),
    share: target.fixture ? await pages(browser, target.fixture.pageUrl, MARKER) : null,
    raw: target.fixture ? await raw(target.fixture.rawUrl) : null,
  }
}
await browser.close()

const out = join(import.meta.dir, "results")
await mkdir(out, { recursive: true })
await writeFile(
  join(out, "hosted.json"),
  `${JSON.stringify({ date: new Date().toISOString(), region: process.env.BENCH_REGION ?? "unknown", results }, null, 2)}\n`,
)
console.log("wrote results/hosted.json")
