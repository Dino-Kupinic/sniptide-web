# Benchmarks

`/benchmarks` publishes the pastebin benchmark: Sniptide measured against the tools on the
comparison pages, with the same method for every tool. The harness lives in
`benchmarks/pastebins`, and its `README.md` explains the method and how anyone can rerun it with
`./benchmarks/pastebins/bench.sh`. The blog post `content/blog/pastebin-benchmark.mdx` reports one
run, where Sniptide is faster and what its features cost.

## Where the figures come from

`benchmarks/pastebins/report.ts` turns a run's raw results into three files in
`benchmarks/pastebins/results`:

- `selfhost.json` and `hosted.json`, the raw results of the run.
- `RESULTS.md`, the report the workflow also prints in its job summary.
- `summary.json`, every table cell as the report prints it, keyed by a row key such as
  `share-page-code-visible`, plus the run's date, runner and workflow run URL.

Tables tint each row's three best figures blue, darkest for the best, which is also bold: the
highest for a rate per second and the lowest for everything else. Ties share a place, and a row
always leaves one figure plain, so a table of two tools marks only the winner. Charts sort the tools best first and draw Sniptide's bar in the pink
highlight.

The site reads only `summary.json`, through `lib/benchmarks.ts`. `/benchmarks` shows its tables,
and each comparison page whose tool has a measured hosted service shows the hosted figures for
Sniptide and that service through `compareBenchmark`. A row key that
the page asks for and the summary lacks fails the build, so a renamed row in the report can't
leave an empty cell.

## Publish a new run

1. Start the Benchmark workflow in GitHub Actions, or run `bench.sh` on a machine like the
   published one. Its `sniptide_image` input, or `SNIPTIDE_IMAGE` for `bench.sh`, measures a
   chosen Sniptide image, such as the tested CI image that `main` publishes before a release, and
   the run measures `ghcr.io/dino-kupinic/sniptide:latest` without it.
   Its `baseline_image` input measures an earlier Sniptide image again on the same runner after the
   full run and writes `results/baseline/selfhost.json`, so a performance change gets a before and
   after from one machine. The report and the site leave the baseline out.
2. Copy `selfhost.json` and `hosted.json` from the run's artifact into
   `benchmarks/pastebins/results`, and run `bun report.ts` in `benchmarks/pastebins`. The report
   reads the run URL from the raw results, so `summary.json` links the right run.
3. Read the prose on `/benchmarks` (`app/benchmarks/page.tsx`) against the new tables. The ranks in
   the opening sentence and the figures in the lists come from the data, and the table captions and
   the paragraphs on caching and on which tools Sniptide is compared with are written by hand.
4. Update `pageUpdated["/benchmarks"]` in `lib/sitemap.ts`.

The blog post draws its charts and tables with `ResultsChart` and `ResultsTable`, which read
`summary.json` like the page, and its prose quotes the run named in its Sources section. After a
rerun, check that the post's sentences still match its charts, or publish a new post when the
results change in a way readers should hear about.
