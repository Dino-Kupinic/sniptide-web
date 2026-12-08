import { BenchmarkChart } from "@/components/benchmarks/benchmark-chart"
import { BenchmarkTable } from "@/components/benchmarks/benchmark-table"
import { benchmark, benchmarkRows } from "@/lib/benchmarks"

// The benchmark components a blog post can use, which read the published run by name:
// "hosted" for the hosted services and "selfhost" for the self-hosted tools.
type Run = "hosted" | "selfhost"

export function ResultsChart(props: { run: Run; row: string; title: string; caption: string }) {
  return <BenchmarkChart table={benchmark[props.run]} {...props} />
}

export function ResultsTable({
  run,
  rows,
  tools,
  caption,
}: {
  run: Run
  // Each row as [key, label], with keys from benchmarks/pastebins/results/summary.json.
  rows: [string, string][]
  tools?: string[]
  caption: string
}) {
  return <BenchmarkTable table={benchmarkRows(benchmark[run], rows, tools)} caption={caption} />
}
