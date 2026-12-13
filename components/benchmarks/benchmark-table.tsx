import type { BenchmarkTable as Table } from "@/lib/benchmarks"

// A figure as a number, such as "1,601" or "0 %", or null for text such as "HIT 5/5".
export function figure(cell: string) {
  const text = cell.replaceAll(",", "").replace(/\s*%$/, "")
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null
}

// Each column's place in its row, 1 to 3, for the best three distinct figures: the highest first
// for a rate such as pages per second, the lowest first for everything else. Tied figures share a
// place. A row keeps at least one figure unplaced, so a two-tool table marks only its winner, and a
// row without two figures, or where every figure ties, has no places.
function places(label: string, cells: string[]) {
  const figures = cells.map(figure)
  const distinct = [...new Set(figures.filter((value): value is number => value !== null))]
  if (distinct.length < 2) return new Map<number, number>()
  distinct.sort((a, b) => (/per second/i.test(label) ? b - a : a - b))
  const podium = distinct.slice(0, Math.min(3, distinct.length - 1))
  return new Map(
    figures.flatMap((value, index) => {
      const place = value === null ? -1 : podium.indexOf(value)
      return place < 0 ? [] : [[index, place + 1] as const]
    }),
  )
}

const placeNames = ["best", "second best", "third best"]

// One table of benchmark results inside .blog-prose: the measure in the pinned first column and
// one column per tool, with figures aligned right in tabular numerals (.benchmark-table in
// app/globals.css). Each row's three best figures sit on a blue tint that fades from first to
// third, the best in bold, and a screen reader hears the place after the figure. The cells are the
// report's own text, so the page shows exactly what benchmarks/pastebins/results/RESULTS.md
// shows. The table fits the text column and scrolls inside its own frame when it can't.
export function BenchmarkTable({
  table,
  caption,
  wide = false,
}: {
  table: Table
  caption: string
  // Lets a table with more than three tools reach past the text column on wide screens. Only a
  // page without a side rail sets it: a blog post keeps its table of contents beside the text.
  wide?: boolean
}) {
  return (
    <figure
      className="benchmark-table my-8"
      data-wide={(wide && table.tools.length > 3) || undefined}
    >
      <div className="blog-table">
        <table>
          <thead>
            <tr>
              <th scope="col">
                <div className="blog-cell">Measure</div>
              </th>
              {table.tools.map((tool) => (
                <th key={tool.id} scope="col">
                  <div className="blog-cell">{tool.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => {
              const placed = places(row.label, row.cells)
              return (
                <tr key={row.key}>
                  <th scope="row">
                    <div className="blog-cell">{row.label}</div>
                  </th>
                  {row.cells.map((cell, index) => {
                    const place = placed.get(index)
                    return (
                      <td key={table.tools[index]?.id ?? index} data-place={place}>
                        <div className="blog-cell">
                          {place === 1 ? <strong>{cell}</strong> : cell}
                          {place ? (
                            <span className="sr-only">, {placeNames[place - 1]}</span>
                          ) : null}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <figcaption className="mx-auto mt-3 max-w-[30rem] text-center text-[0.8125rem] leading-5 text-pretty text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}
