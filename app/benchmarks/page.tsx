import { ArrowRightIcon } from "lucide-react"
import { BenchmarkTable } from "@/components/benchmarks/benchmark-table"
import { BlogShell } from "@/components/blog/blog-shell"
import { primaryButton, secondaryButton } from "@/components/blog/buttons"
import { InlineCta } from "@/components/blog/comparison"
import { GitHubMark } from "@/components/github-mark"
import { JsonLd } from "@/components/json-ld"
import {
  type BenchmarkTable as BenchmarkTableData,
  benchmark,
  benchmarkCell,
  benchmarkDate,
  benchmarkPostSlug,
  benchmarkRows,
  benchmarkSourceUrl,
  benchmarksDescription,
  benchmarksPath,
  benchmarkWorkflowUrl,
  formatBenchmarkDate,
} from "@/lib/benchmarks"
import { postPath } from "@/lib/blog"
import {
  comparePagePath,
  comparePages,
  comparePath,
  competitorData,
  featureCount,
  featureTotal,
  product,
} from "@/lib/compare"
import { links } from "@/lib/links"
import { pageMetadata } from "@/lib/metadata"
import { subpageGraph } from "@/lib/structured-data"

export const metadata = pageMetadata({
  path: benchmarksPath,
  title: "Pastebin benchmarks",
  description: benchmarksDescription,
})

const graph = subpageGraph({
  type: "TechArticle",
  path: benchmarksPath,
  name: "Pastebin benchmarks",
  description: benchmarksDescription,
  dateModified: benchmarkDate,
})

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

const codeRank = rank(hosted, "share-page-code-visible")
const pagesRank = rank(selfhost, "share-pages-per-second-at-32-concurrent", false)
const rawRank = rank(selfhost, "raw-reads-per-second-at-32-concurrent", false)
const paintRank = rank(hosted, "share-page-lcp")
const ordinals = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
]
const counts = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
// A place in words, such as "second", or "last" for the bottom place.
const ordinal = ({ place, of }: { place: number; of: number }) =>
  place === of ? "last" : ordinals[place - 1]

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

// The range of single share page times for the tools without accounts, search or revisions.
const minimalPageTimes = ["privatebin", "microbin", "hastebin"]
  .map((id) => value(benchmarkCell(selfhost, "share-page-html-median", id)))
  .sort((a, b) => a - b)
const minimalPage = { fastest: minimalPageTimes[0], slowest: minimalPageTimes.at(-1) }

const db = selfhost.database
const sniptide = (table: BenchmarkTableData, key: string) => benchmarkCell(table, key, "sniptide")
const cell = benchmarkCell
const ms = (n: number) => n.toLocaleString("en-US")

// The hosted service that came first on a row, when it isn't Sniptide, and by how much.
function leadOver(key: string) {
  const first = hosted.tools
    .map((tool) => ({ tool, score: value(cell(hosted, key, tool.id)) }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((a, b) => a.score - b.score)[0]
  if (!first || first.tool.id === "sniptide") return null
  return { name: first.tool.name, by: Math.round(value(sniptide(hosted, key)) - first.score) }
}
const codeLead = leadOver("share-page-code-visible")
const paintLead = leadOver("share-page-lcp")
// Share of the whole stack's cold start that the database server takes, in percent.
const databaseShare = db
  ? Math.round(
      (db.databaseStartMs / value(sniptide(selfhost, "cold-start-to-first-response-whole-stack"))) *
        100,
    )
  : null

// Sniptide's feature count against the runner-up's, from the comparison pages' data.
const features = featureCount("sniptide")
const runnerUp = competitorData.products
  .filter((item) => item.id !== "sniptide")
  .map((item) => ({ name: item.name, count: featureCount(item.id) }))
  .sort((a, b) => b.count - a.count)[0]

const rerunSteps = `git clone https://github.com/Dino-Kupinic/sniptide-web
cd sniptide-web/benchmarks/pastebins
./bench.sh`

// The benchmark's results with the method and its limits, so a reader can judge the numbers and
// rerun them. Every figure comes from benchmarks/pastebins/results/summary.json (lib/benchmarks.ts).
export default function Page() {
  return (
    <BlogShell cta>
      <JsonLd graph={graph} />
      <article
        data-cta-location="benchmarks"
        className="mx-auto w-full max-w-[44rem] px-5 pt-8 pb-12 md:px-0 md:pt-14 md:pb-16"
      >
        <header>
          <h1 className="font-heading text-[34px] leading-10 font-medium tracking-[-0.03em] text-balance md:text-5xl md:leading-[3.5rem]">
            Pastebin benchmarks
          </h1>
          <p className="mt-5 text-lg leading-7 text-pretty text-muted-foreground md:text-xl md:leading-8">
            Of the {counts[codeRank.of - 1]} hosted services that served a share page, Sniptide's
            showed its code {ordinal(codeRank)} and finished drawing {ordinal(paintRank)}.{" "}
            Self-hosted, it carries {features} of the {featureTotal} features on the comparison
            pages, more than any other tool, and the tables show what that costs on a small machine.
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
            Sniptide publishes this benchmark, so the{" "}
            <a href={benchmarkSourceUrl}>harness and the raw results</a> are public and you can
            check any figure. The latest run measured on{" "}
            <time dateTime={benchmarkDate}>{formatBenchmarkDate(benchmarkDate)}</time>, and it
            covers every tool on the comparison pages.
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
            wide
            table={hostedTable}
            caption={`Medians of ${hosted.loads} page loads and 20 raw reads per service on ${formatBenchmarkDate(hosted.date)}. Toptal Hastebin refused the runner, GitLab asked for an account on its new snippet page, and Pastes.io and dpaste refused raw reads.`}
          />
          <p>
            Sniptide's and Pastes.io's share pages came from Cloudflare's cache on every load.
            GitHub Gist's share page carries no cache header, Pastebin's and dpaste's are marked
            dynamic and GitLab's bypasses its cache, so those build the page for each visit, and
            part of the gap to them is that difference. Sniptide refreshes a cached page in the
            background once it is five minutes old, but the first visit after an edit goes to its
            own server and takes longer.
          </p>

          <h2 id="self-hosted">Self-hosted on one machine</h2>
          <p>
            The five tools that can be self-hosted ran one at a time on the same {environment.cpu}{" "}
            runner, each limited to two CPUs and 2 GiB of memory, with the load generator on the
            other CPUs. Each figure is the median of {environment.rounds} rounds.
          </p>
          <BenchmarkTable
            wide
            table={speedTable}
            caption={`Sniptide serves the ${ordinal(pagesRank)} most share pages and the ${ordinal(rawRank)} most raw reads per second of the ${counts[pagesRank.of - 1]} tools, and it creates a paste faster than Opengist, the closest tool in features.`}
          />
          <BenchmarkTable
            wide
            table={footprintTable}
            caption={`${db?.name ?? "The database"} takes ${databaseShare ?? "part"} percent of Sniptide's cold start, and the app alone is still the largest of the five.`}
          />
          <h2 id="where-sniptide-is-faster">Where Sniptide is faster</h2>
          <ul>
            <li>
              Its hosted share page showed its code in {sniptide(hosted, "share-page-code-visible")}{" "}
              ms
              {codeLead ? "" : `, sooner than the other ${codeRank.of - 1} services,`} and finished
              drawing in {sniptide(hosted, "share-page-lcp")} ms, against{" "}
              {cell(hosted, "share-page-code-visible", "gist")} ms and{" "}
              {cell(hosted, "share-page-lcp", "gist")} ms for GitHub Gist.
              {codeLead
                ? ` ${codeLead.name} showed the first line of code ${codeLead.by} ms sooner.`
                : null}
              {paintLead ? ` ${paintLead.name} finished drawing ${paintLead.by} ms sooner.` : null}
            </li>
            <li>
              Its new paste page drew in {sniptide(hosted, "new-paste-page-lcp")} ms, against{" "}
              {cell(hosted, "new-paste-page-lcp", "gist")} ms for GitHub Gist and{" "}
              {cell(hosted, "new-paste-page-lcp", "pastebin")} ms for Pastebin.
            </li>
            <li>
              Against Opengist, the closest self-hosted tool in features, it creates a paste in{" "}
              {sniptide(selfhost, "create-a-paste-median")} ms instead of{" "}
              {cell(selfhost, "create-a-paste-median", "opengist")} ms and serves{" "}
              {sniptide(selfhost, "raw-reads-per-second-at-32-concurrent")} raw reads per second
              instead of {cell(selfhost, "raw-reads-per-second-at-32-concurrent", "opengist")}.
            </li>
            <li>
              With {environment.concurrency} clients at once on two CPUs, it serves{" "}
              {sniptide(selfhost, "share-pages-per-second-at-32-concurrent")} share pages per second
              with a p99 of {sniptide(selfhost, "share-page-p99-under-load")} ms. It keeps a public
              page it has just served in memory for five seconds, already compressed, so a link that
              many people open at once is rendered at most once every five seconds.
            </li>
          </ul>

          <h2 id="what-the-features-cost">What the features cost</h2>
          <p>
            Sniptide has {features} of the {featureTotal} features on the{" "}
            <a href={comparePath}>comparison pages</a>, and the next tool, {runnerUp?.name}, has{" "}
            {runnerUp?.count}. Accounts, search, revisions, collections, view analytics and the MCP
            server need a database and more work on each request, and a small server shows it:
          </p>
          <ul>
            <li>
              One share page request takes {sniptide(selfhost, "share-page-html-median")} ms, where
              PrivateBin, MicroBin and Hastebin, which have no accounts, search or revisions, answer
              in {minimalPage.fastest} to {minimalPage.slowest} ms.
            </li>
            <li>
              It needs {sniptide(selfhost, "cold-start-to-first-response-whole-stack")} ms to start
              and {sniptide(selfhost, "memory-at-idle-whole-stack")} MiB at idle.
              {db
                ? ` ${db.name} takes ${ms(db.databaseStartMs)} ms and ${db.databaseIdleMiB} MiB of that, where the other tools keep their pastes in files or an embedded database.`
                : null}
            </li>
            <li>
              Its hosted raw read took {sniptide(hosted, "raw-read-median")} ms, against{" "}
              {cell(hosted, "raw-read-median", "gist")} ms for GitHub Gist, both from a CDN cache.
            </li>
          </ul>
          <p>
            For the smallest box that turns text into a link, MicroBin or PrivateBin fits better.
          </p>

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

          <InlineCta
            title="Save your next snippet in Sniptide"
            description="Paste once and find it again from the browser, the terminal or your agent."
            href={links.signUp}
            label="Create your first paste"
            secondaryHref={links.selfHost}
            secondaryLabel="Self-host it"
          />
        </div>
      </article>
    </BlogShell>
  )
}
