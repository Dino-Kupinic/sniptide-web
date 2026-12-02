import { nextVisitor } from "./http"
import { round, summarize } from "./stats"

// A closed-loop load test: `concurrency` workers each send a request, wait for the full response
// and send the next, for `durationMs`. Closed loops never queue more work than the server can
// take, so the result is the throughput the server sustains at that concurrency.
export async function closedLoop(
  urls: string[],
  concurrency: number,
  durationMs: number,
  headers: Record<string, string> = {},
) {
  const latencies: number[] = []
  const statuses: Record<string, number> = {}
  let next = 0
  const deadline = performance.now() + durationMs

  async function worker() {
    while (performance.now() < deadline) {
      const url = urls[next++ % urls.length] as string
      const start = performance.now()
      let status = "error"
      try {
        const response = await fetch(url, { headers: { ...headers, ...nextVisitor() } })
        await response.arrayBuffer()
        status = String(response.status)
      } catch {
        // Counted as an error below.
      }
      latencies.push(performance.now() - start)
      statuses[status] = (statuses[status] ?? 0) + 1
    }
  }

  const start = performance.now()
  await Promise.all(Array.from({ length: concurrency }, worker))
  const elapsed = performance.now() - start
  const ok = statuses["200"] ?? 0
  return {
    concurrency,
    seconds: round(elapsed / 1000),
    requests: latencies.length,
    okPerSecond: round(ok / (elapsed / 1000), 1),
    errorRate: round(1 - ok / Math.max(1, latencies.length), 4),
    statuses,
    latency: summarize(latencies),
  }
}
