# Benchmarks

`/benchmarks` publishes the pastebin benchmark: Sniptide measured against the tools on the
comparison pages, with the same method for every tool. The harness lives in
`benchmarks/pastebins`, and its `README.md` explains the method and how anyone can rerun it with
`./benchmarks/pastebins/bench.sh`. The blog post `content/blog/pastebin-benchmark.mdx` reports one
run and says where Sniptide is slower.

## Where the figures come from

`benchmarks/pastebins/report.ts` turns a run's raw results into three files in
`benchmarks/pastebins/results`:

- `selfhost.json` and `hosted.json`, the raw results of the run.
- `RESULTS.md`, the report the workflow also prints in its job summary.
- `summary.json`, every table cell as the report prints it, keyed by a row key such as
  `share-page-code-visible`, plus the run's date, runner and workflow run URL.

The site reads only `summary.json`, through `lib/benchmarks.ts`. `/benchmarks` shows its tables,
and each comparison page shows Sniptide next to its tool through `compareBenchmark`. A row key that
the page asks for and the summary lacks fails the build, so a renamed row in the report can't
leave an empty cell.

## Publish a new run

1. Start the Benchmark workflow in GitHub Actions, or run `bench.sh` on a machine like the
   published one.
2. Copy `selfhost.json` and `hosted.json` from the run's artifact into
   `benchmarks/pastebins/results`, and run `bun report.ts` in `benchmarks/pastebins`. The report
   reads the run URL from the raw results, so `summary.json` links the right run.
3. Read the prose on `/benchmarks` (`app/benchmarks/page.tsx`) against the new tables. The ranks in
   the opening sentence come from the data, and the paragraphs on caching, PostgreSQL and where
   Sniptide is slower are written by hand.
4. Update `pageUpdated["/benchmarks"]` in `lib/sitemap.ts`.

The blog post reports the run named in its Sources section. Leave its figures alone after a rerun,
or publish a new post when the results change in a way readers should hear about.
