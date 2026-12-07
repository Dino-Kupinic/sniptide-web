import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import hosted from "./hosted.json"
import { launch, type PageSample, samplePage } from "./lib/browser"
import { type Creator, createFixture } from "./lib/fixtures"
import { median, summarize } from "./lib/stats"
import { MARKER } from "./snippet"

// Loads each hosted service's pages from one machine, so they share a network path. The request
// rate stays at what one person clicking around would cause: a few page loads and raw reads per
// service, seconds apart. A service with a durable link has a fixture in hosted.json, created
// by hand. A service whose links expire within days gets one paste per run, created at the start
// through the way it documents for scripts (lib/fixtures.ts).
//
// Each fixture is requested once before it is measured, so every service is measured with its
// CDN cache warm, as a share link is once its first visitor has opened it. The CDN's verdict on
// each measured response is recorded, so the report can show whether the cache served it.

const PAGE_SAMPLES = 5
const RAW_SAMPLES = 20
const PAUSE_MS = 2000
const RAW_PAUSE_MS = 500
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"

interface Target {
  id: string
  name: string
  startUrl: string
  fixture: { pageUrl: string; rawUrl: string } | null
  // Creates the fixture at the start of each run, for a service whose links expire.
  create?: { creator: Creator; base: string }
  // Headers the raw read needs, such as PrivateBin's JSON API marker.
  rawHeaders?: Record<string, string>
}

// Counts each value, such as { HIT: 4, MISS: 1 }, leaving out responses without one.
function tally(values: (string | null)[]) {
  const counts: Record<string, number> = {}
  for (const value of values) if (value) counts[value] = (counts[value] ?? 0) + 1
  return counts
}

// One unmeasured request for each fixture URL, so the measured ones find the CDN cache warm.
async function warmUp(urls: string[]) {
  for (const url of urls) {
    const response = await fetch(url, { headers: { "user-agent": BROWSER_USER_AGENT } })
    await response.arrayBuffer()
    console.log(
      `  warm-up ${url}: ${response.status} ${response.headers.get("cf-cache-status") ?? response.headers.get("x-cache") ?? "no cache header"}`,
    )
    await Bun.sleep(PAUSE_MS)
  }
}

function summarizePages(samples: PageSample[]) {
  const ok = samples.filter((s) => !s.error)
  const pick = (key: keyof PageSample) =>
    ok.map((s) => s[key]).filter((v): v is number => typeof v === "number")
  return {
    n: samples.length,
    failures: samples.length - ok.length,
    statuses: [...new Set(samples.map((s) => s.status))],
    cacheStatuses: tally(samples.map((s) => s.cacheStatus)),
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

async function raw(url: string, extraHeaders: Record<string, string> = {}) {
  const times: number[] = []
  const statuses: number[] = []
  const cache: (string | null)[] = []
  let bytes = 0
  for (let i = 0; i < RAW_SAMPLES; i++) {
    const start = performance.now()
    const response = await fetch(url, {
      redirect: "manual",
      headers: { "user-agent": "sniptide-benchmark", ...extraHeaders },
    })
    bytes = (await response.arrayBuffer()).byteLength
    times.push(performance.now() - start)
    statuses.push(response.status)
    cache.push(response.headers.get("cf-cache-status") ?? response.headers.get("x-cache"))
    await Bun.sleep(RAW_PAUSE_MS)
  }
  return {
    url,
    statuses: [...new Set(statuses)],
    cacheStatuses: tally(cache),
    bytes,
    ...summarize(times),
  }
}

const browser = await launch()
const results: Record<string, unknown> = {}
for (const target of hosted.targets as Target[]) {
  console.log(`hosted: ${target.name}`)
  let created = false
  if (!target.fixture && target.create) {
    try {
      target.fixture = await createFixture(
        target.create.creator,
        target.create.base,
        target.rawHeaders,
      )
      created = true
      console.log(`  created ${target.fixture.pageUrl}`)
    } catch (error) {
      console.log(`  could not create a fixture: ${error}`)
    }
  }
  if (target.fixture) await warmUp([target.fixture.pageUrl, target.fixture.rawUrl])
  results[target.id] = {
    name: target.name,
    created,
    start: await pages(browser, target.startUrl, null),
    share: target.fixture ? await pages(browser, target.fixture.pageUrl, MARKER) : null,
    raw: target.fixture ? await raw(target.fixture.rawUrl, target.rawHeaders) : null,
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
