import { BenchmarkChart } from "@/components/benchmarks/benchmark-chart"
import { BenchmarkTable } from "@/components/benchmarks/benchmark-table"
import { benchmark, benchmarkRows } from "@/lib/benchmarks"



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
  
  rows: [string, string][]
  tools?: string[]
  caption: string
}) {
  return <BenchmarkTable table={benchmarkRows(benchmark[run], rows, tools)} caption={caption} />
}
