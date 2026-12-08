import type { BenchmarkTable as Table } from "@/lib/benchmarks"

// A figure as a number, such as "1,601" or "0 %", or null for text such as "HIT 5/5".
export function figure(cell: string) {
  const text = cell.replaceAll(",", "").replace(/\s*%$/, "")
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null
}

// The columns that hold a row's best figure: the highest for a rate such as pages per second, the
// lowest for everything else. A row without two figures, or where every figure ties, has none.
function winners(label: string, cells: string[]) {
  const figures = cells.map(figure)
  const known = figures.filter((value): value is number => value !== null)
  if (known.length < 2 || known.every((value) => value === known[0])) return new Set<number>()
  const best = /per second/i.test(label) ? Math.max(...known) : Math.min(...known)
  return new Set(figures.flatMap((value, index) => (value === best ? [index] : [])))
}

// One table of benchmark results inside .blog-prose: the measure in the pinned first column and
// one column per tool, with figures aligned right in tabular numerals (.benchmark-table in
// app/globals.css) and each row's best figure in bold on a faint blue tint. The cells are the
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
              const best = winners(row.label, row.cells)
              return (
                <tr key={row.key}>
                  <th scope="row">
                    <div className="blog-cell">{row.label}</div>
                  </th>
                  {row.cells.map((cell, index) => (
                    <td
                      key={table.tools[index]?.id ?? index}
                      className={best.has(index) ? "benchmark-win" : undefined}
                    >
                      <div className="blog-cell">
                        {best.has(index) ? <strong>{cell}</strong> : cell}
                      </div>
                    </td>
                  ))}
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
