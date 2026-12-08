import { figure } from "@/components/benchmarks/benchmark-table"
import { type BenchmarkTable, benchmarkCell } from "@/lib/benchmarks"

type Props = {
  table: BenchmarkTable
  row: string
  // The measure with its unit, such as "Share page drawn (ms)". It titles the chart.
  title: string
  // What the reader should notice, in one sentence.
  caption: string
}

// One measure as horizontal bars, one per tool, best first, on a shared zero-based scale. Bars
// use the link blue (Tide Blue, or Tide Light in dark mode) and Sniptide's bar the pink highlight,
// the one emphasized mark DESIGN.md allows a chart. Every bar carries its value as text, so the
// chart doesn't rely on color, and the full figures are in the table next to it. A tool without a
// figure, such as one that refused the runner, shows the report's reason instead of a bar. The
// chart sits flat on the page, as the blog's style guide asks of charts.
export function BenchmarkChart({ table, row, title, caption }: Props) {
  const higherIsBetter = /per second/i.test(title)
  const bars = table.tools.map((tool) => {
    const cell = benchmarkCell(table, row, tool.id)
    return { tool, cell, value: figure(cell) }
  })
  const known = bars.filter((bar) => bar.value !== null) as {
    tool: { id: string; name: string }
    cell: string
    value: number
  }[]
  const max = Math.max(...known.map((bar) => bar.value), 0)
  const best = higherIsBetter ? max : Math.min(...known.map((bar) => bar.value))
  known.sort((a, b) => (higherIsBetter ? b.value - a.value : a.value - b.value))
  const rows = [...known, ...bars.filter((bar) => bar.value === null)]

  return (
    <figure className="benchmark-chart my-8">
      <div>
        <p className="m-0 text-[0.9375rem] leading-6 font-medium text-foreground">{title}</p>
        <ul className="not-prose mt-4 flex list-none flex-col gap-2.5 p-0">
          {rows.map(({ tool, cell, value }) => (
            <li
              key={tool.id}
              title={`${tool.name}: ${cell}`}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm leading-5 md:grid-cols-[10rem_minmax(0,1fr)_5rem]"
            >
              <span className="min-w-0 text-foreground">{tool.name}</span>
              <span className="relative h-5 min-w-0">
                {value !== null && max > 0 ? (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 rounded-r-sm ${tool.id === "sniptide" ? "bg-highlight" : "bg-link"}`}
                    style={{ width: `max(2px, ${(value / max) * 100}%)` }}
                  />
                ) : null}
              </span>
              <span
                className={`text-end tabular-nums ${value === null ? "text-muted-foreground" : "text-foreground"} ${value === best ? "font-semibold" : ""}`}
              >
                {cell}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mx-auto mt-3 max-w-[30rem] text-center text-[0.8125rem] leading-5 text-pretty text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}
