import { ArrowRightIcon } from "lucide-react"
import type { Metadata } from "next"
import { BenchmarkTable } from "@/components/benchmarks/benchmark-table"
import { BlogShell } from "@/components/blog/blog-shell"
import { primaryButton, secondaryButton } from "@/components/blog/buttons"
import { GitHubMark } from "@/components/github-mark"
import {
  type BenchmarkTable as BenchmarkTableData,
  benchmark,
  benchmarkCell,
  benchmarkDate,
  benchmarkFileUrl,
  benchmarkPostSlug,
  benchmarkRows,
  benchmarkSourceUrl,
  benchmarksDescription,
  benchmarksPath,
  benchmarkWorkflowUrl,
  formatBenchmarkDate,
} from "@/lib/benchmarks"
import { postPath } from "@/lib/blog"
import { comparePagePath, comparePages, comparePath, product } from "@/lib/compare"

export const metadata: Metadata = {
  title: "Pastebin benchmarks",
  description: benchmarksDescription,
  alternates: { canonical: benchmarksPath },
}

const { environment, selfhost, hosted } = benchmark

// Numbers from the report, such as "1,028", as numbers, so the summary can rank the tools.
const value = (text: string) => Number(text.replaceAll(",", ""))

function rank(table: BenchmarkTableData, key: string, lowerIsBetter = true) {
  const scores = table.tools
    .map((tool) => ({ id: tool.id, score: value(benchmarkCell(table, key, tool.id)) }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((a, b) => (lowerIsBetter ? a.score - b.score : b.score - a.score))
  return { place: scores.findIndex((entry) => entry.id === "sniptide") + 1, of: scores.length }
}

const shareRank = rank(hosted, "share-page-code-visible")
const pagesRank = rank(selfhost, "share-pages-per-second-at-32-concurrent", false)
const idleRank = rank(selfhost, "memory-at-idle-whole-stack")
const ordinals = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"]
const counts = ["one", "two", "three", "four", "five", "six", "seven", "eight"]
// A rank in words, such as "second of four", or "last of five" for the bottom place.
const placeOf = ({ place, of }: { place: number; of: number }) =>
  `${place === of ? "last" : ordinals[place - 1]} of ${counts[of - 1]}`

const hostedTable = benchmarkRows(hosted, [
  ["share-page-code-visible", "Share page, code visible (ms)"],
  ["share-page-lcp", "Share page, largest contentful paint (ms)"],
  ["share-page-transfer", "Share page, transfer (KiB)"],
  ["share-page-cdn-cache", "Share page, served from CDN cache"],
  ["raw-read-median", "Raw read, median (ms)"],
  ["raw-read-cdn-cache", "Raw read, served from CDN cache"],
  ["new-paste-page-lcp", "New paste page, largest contentful paint (ms)"],
])

const speedTable = benchmarkRows(selfhost, [
  ["create-a-paste-median", "Create a paste, median (ms)"],
  ["raw-read-median", "Raw read, median (ms)"],
  ["share-page-html-median", "Share page HTML, median (ms)"],
  [
    "raw-reads-per-second-at-32-concurrent",
    `Raw reads per second, ${environment.concurrency} at once`,
  ],
  [
    "share-pages-per-second-at-32-concurrent",
    `Share pages per second, ${environment.concurrency} at once`,
  ],
  ["share-page-p99-under-load", "Share page p99 under load (ms)"],
  ["code-visible-in-a-browser", "Code visible in a browser (ms)"],
  ["share-page-transfer-cold-cache", "Share page transfer (KiB)"],
])

const footprintTable = benchmarkRows(selfhost, [
  ["storage", "Storage"],
  ["cold-start-to-first-response-whole-stack", "Cold start, whole stack (ms)"],
  ["cold-start-app-only", "Cold start, app only (ms)"],
  ["memory-at-idle-whole-stack", "Memory at idle, whole stack (MiB)"],
  ["memory-at-idle-app-only", "Memory at idle, app only (MiB)"],
  ["peak-memory-under-load-whole-stack", "Peak memory, whole stack (MiB)"],
  ["image-size-uncompressed-with-any-database", "Image size with any database (MiB)"],
  ["errors-under-load", "Errors under load"],
])

const db = selfhost.database
const runLink = environment.workflowRunUrl
const sniptide = (table: BenchmarkTableData, key: string) => benchmarkCell(table, key, "sniptide")

const rerunSteps = `git clone https://github.com/Dino-Kupinic/sniptide-web
cd sniptide-web/benchmarks/pastebins
./bench.sh`

// The benchmark's results with the method and its limits, so a reader can judge the numbers and
// rerun them. Every figure comes from benchmarks/pastebins/results/summary.json (lib/benchmarks.ts).
export default function Page() {
  return (
    <BlogShell cta>
      <article
        data-cta-location="benchmarks"
        className="mx-auto w-full max-w-[44rem] px-5 pt-8 pb-12 md:px-0 md:pt-14 md:pb-16"
      >
        <header>
          <h1 className="font-heading text-[34px] leading-10 font-medium tracking-[-0.03em] text-balance md:text-5xl md:leading-[3.5rem]">
            Pastebin benchmarks
          </h1>
          <p className="mt-5 text-lg leading-7 text-pretty text-muted-foreground md:text-xl md:leading-8">
            Sniptide's hosted share page came {placeOf(shareRank)} for showing the code. Self-hosted
            on one small machine, it came {placeOf(pagesRank)} for share page throughput and{" "}
            {placeOf(idleRank)} for memory at idle.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={benchmarkSourceUrl} className={primaryButton}>
              <GitHubMark className="size-4" />
              Rerun it yourself
            </a>
            <a href={postPath(benchmarkPostSlug)} className={secondaryButton}>
              Read the write-up
            </a>
          </div>
        </header>

        <div className="blog-prose mt-10">
          <p>
            Sniptide publishes this benchmark and is one of the tools in it, so the harness, the
            method and the raw results are public. The latest run measured on{" "}
            <time dateTime={benchmarkDate}>{formatBenchmarkDate(benchmarkDate)}</time>
            {runLink ? (
              <>
                {" "}
                in <a href={runLink}>workflow run {environment.workflowRunId}</a>
              </>
            ) : null}
            . Its raw numbers are in{" "}
            <a href={benchmarkFileUrl("results/selfhost.json")}>selfhost.json</a> and{" "}
            <a href={benchmarkFileUrl("results/hosted.json")}>hosted.json</a>, and every table below
            is also in <a href={benchmarkFileUrl("results/RESULTS.md")}>RESULTS.md</a>.
          </p>

          <h2 id="hosted">Hosted share pages</h2>
          <p>
            Each service's share page was loaded {hosted.loads} times in a fresh browser from one
            GitHub-hosted runner in the{" "}
            {hosted.region.includes("United States") ? "United States" : "same region"}, after one
            unmeasured request that warmed its CDN cache. "Code visible" is the time until the
            snippet's text is on the screen.
          </p>
          <BenchmarkTable
            table={hostedTable}
            caption={`Medians of ${hosted.loads} page loads and 20 raw reads per service on ${formatBenchmarkDate(hosted.date)}. Toptal Hastebin refused the runner, and Pastes.io refused its raw reads.`}
          />
          <p>
            Sniptide's share page came from Cloudflare's cache on every load, and Pastes.io's on
            most loads. GitHub Gist's share page carries no cache header and Pastebin's is marked
            dynamic, so those two build the page for each visit, and part of the gap to them is that
            difference. Sniptide keeps a public paste at the edge for five minutes, so the first
            visit after that, or after an edit, goes to its own server and takes longer.
          </p>

          <h2 id="self-hosted">Self-hosted on one machine</h2>
          <p>
            The five tools that can be self-hosted ran one at a time on the same {environment.cpu}{" "}
            runner, each limited to two CPUs and 2 GiB of memory, with the load generator on the
            other CPUs. Each figure is the median of {environment.rounds} rounds.
          </p>
          <BenchmarkTable
            table={speedTable}
            caption="Sniptide creates a paste and answers a raw read faster than Opengist, and it serves the fewest share pages per second of the five."
          />
          <BenchmarkTable
            table={footprintTable}
            caption="Sniptide needs the longest start and the most memory of the five, with or without its database."
          />
          {db ? (
            <p>
              {db.tool} is the only tool here with a separate database server. Of its{" "}
              {db.coldStartMs.toLocaleString("en-US")} ms cold start, {db.name} took{" "}
              {db.databaseStartMs.toLocaleString("en-US")} ms to accept connections and the app{" "}
              {db.appStartMs.toLocaleString("en-US")} ms after that. At idle, {db.name} used{" "}
              {db.databaseIdleMiB} MiB and the app {db.appIdleMiB} MiB. The other tools keep their
              pastes in files or an embedded database inside their own container.
            </p>
          ) : null}

          <h2 id="where-sniptide-is-slower">Where Sniptide is slower</h2>
          <ul>
            <li>
              A self-hosted Sniptide serves{" "}
              {sniptide(selfhost, "share-pages-per-second-at-32-concurrent")} share pages per second
              on two CPUs, where PrivateBin, MicroBin and the haste-server fork serve hundreds to
              thousands. Its share page renders code on the server for every request.
            </li>
            <li>
              It needs {sniptide(selfhost, "cold-start-to-first-response-whole-stack")} ms to start
              and {sniptide(selfhost, "memory-at-idle-whole-stack")} MiB at idle with PostgreSQL.
              Without the database, the app alone is still the slowest to start and the largest.
            </li>
            <li>
              Its hosted raw read took {sniptide(hosted, "raw-read-median")} ms, against{" "}
              {benchmarkCell(hosted, "raw-read-median", "gist")} ms for GitHub Gist and{" "}
              {benchmarkCell(hosted, "raw-read-median", "pastebin")} ms for Pastebin, all three from
              a CDN cache.
            </li>
          </ul>

          <h2 id="method">How it was measured</h2>
          <ul>
            <li>
              Every tool stores the same 1.7 KB TypeScript file, created through its own API or form
              with the visibility closest to unlisted.
            </li>
            <li>
              Self-hosted tools start from an empty volume each round, with images pulled before the
              clock starts. Creates and reads run one at a time, then 20 seconds with{" "}
              {environment.concurrency} clients at once.
            </li>
            <li>
              Hosted services get the request rate of one person clicking around: a few page loads
              seconds apart. The script creates nothing on them.
            </li>
            <li>
              Throughput can differ by a factor of two between runners, so compare tools within one
              run, never across runs.
            </li>
          </ul>
          <p>
            The <a href={`${benchmarkSourceUrl}#readme`}>README</a> lists every configuration change
            each tool gets and the remaining caveats.
          </p>

          <h2 id="rerun">Run it yourself</h2>
          <p>
            The benchmark needs Docker, Bun and a Linux machine with at least four CPUs. One script
            installs the browser, runs both parts and writes the report:
          </p>
          <pre className="overflow-x-auto rounded-lg border bg-muted px-4 py-3 font-mono text-sm leading-6">
            <code>{rerunSteps}</code>
          </pre>
          <p>
            To run it on GitHub's machines instead, fork the repository and start the{" "}
            <a href={benchmarkWorkflowUrl}>Benchmark workflow</a> from the Actions tab.
          </p>

          <h2 id="features">Features compared</h2>
          <p>
            Speed is one part of choosing a tool. The <a href={comparePath}>comparison pages</a> set
            Sniptide's features beside each tool's, with a source for every fact.
          </p>
          <ul>
            {comparePages.map((page) => (
              <li key={page.slug}>
                <a href={comparePagePath(page.slug)}>Sniptide vs {product(page.competitor).name}</a>
              </li>
            ))}
          </ul>
          <p>
            <a href={comparePath} className="inline-flex items-center gap-1.5">
              All comparisons
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </a>
          </p>
        </div>
      </article>
    </BlogShell>
  )
}
