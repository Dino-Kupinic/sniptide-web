import { type Browser, chromium } from "playwright"
import { round } from "./stats"

// Loads a page in a fresh browser context, so nothing is cached, and records what a visitor waits
// for. `codeVisibleMs` is the time from navigation until the marker text is on the page, which
// also covers tools that render or decrypt the paste in the browser after the HTML arrives.

export interface PageSample {
  codeVisibleMs: number | null
  fcpMs: number | null
  lcpMs: number | null
  loadMs: number | null
  transferKiB: number
  requests: number
  status: number | null
  // The CDN's verdict on the HTML document, such as Cloudflare's HIT or MISS, when it sends one.
  cacheStatus: string | null
  error?: string
}

// Reads the cache verdict a CDN adds to a response: Cloudflare's cf-cache-status, or the X-Cache
// header that Fastly and other CDNs send.
export function cacheStatusOf(headers: Record<string, string>) {
  return headers["cf-cache-status"] ?? headers["x-cache"] ?? null
}

export async function launch() {
  // BENCH_CHROMIUM points at a preinstalled browser when Playwright's own download is unavailable.
  return chromium.launch({
    args: ["--disable-extensions"],
    executablePath: process.env.BENCH_CHROMIUM || undefined,
  })
}

export async function samplePage(
  browser: Browser,
  url: string,
  marker: string | null,
  timeoutMs = 30_000,
): Promise<PageSample> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send("Network.enable")
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true })
  let bytes = 0
  let requests = 0
  cdp.on("Network.loadingFinished", (event) => {
    bytes += event.encodedDataLength
    requests++
  })

  const sample: PageSample = {
    codeVisibleMs: null,
    fcpMs: null,
    lcpMs: null,
    loadMs: null,
    transferKiB: 0,
    requests: 0,
    status: null,
    cacheStatus: null,
  }
  try {
    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: number | null }
      w.__lcp = null
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const last = entries[entries.length - 1]
        if (last) w.__lcp = last.startTime
      }).observe({ type: "largest-contentful-paint", buffered: true })
    })
    const response = await page.goto(url, { waitUntil: "commit", timeout: timeoutMs })
    sample.status = response?.status() ?? null
    sample.cacheStatus = response ? cacheStatusOf(await response.allHeaders()) : null
    if (marker) {
      const handle = await page.waitForFunction(
        (text) => (document.body?.innerText.includes(text) ? performance.now() : 0),
        marker,
        { timeout: timeoutMs, polling: "raf" },
      )
      sample.codeVisibleMs = round(Number(await handle.jsonValue()), 1)
    }
    await page.waitForLoadState("load", { timeout: timeoutMs })
    await page.waitForTimeout(1000)
    const timings = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]
      return {
        fcp: fcp?.startTime ?? null,
        lcp: (window as unknown as { __lcp: number | null }).__lcp,
        load: nav ? nav.loadEventEnd : null,
      }
    })
    sample.fcpMs = timings.fcp === null ? null : round(timings.fcp, 1)
    sample.lcpMs = timings.lcp === null ? null : round(timings.lcp, 1)
    sample.loadMs = timings.load === null ? null : round(timings.load, 1)
  } catch (error) {
    sample.error = error instanceof Error ? error.message.split("\n")[0] : String(error)
  } finally {
    sample.transferKiB = round(bytes / 1024, 1)
    sample.requests = requests
    await context.close()
  }
  return sample
}
