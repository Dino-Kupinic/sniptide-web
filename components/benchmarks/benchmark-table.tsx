import type { BenchmarkTable as Table } from "@/lib/benchmarks"

// One table of benchmark results inside .blog-prose: the measure in the pinned first column and
// one column per tool, with figures aligned right in tabular numerals (.benchmark-table in
// app/globals.css). The cells are the report's own text, so the page shows exactly what
// benchmarks/pastebins/results/RESULTS.md shows. A table with more than three tools reaches past
// the text column on wide screens, so every column fits without scrolling.
export function BenchmarkTable({ table, caption }: { table: Table; caption: string }) {
  return (
    <figure className="benchmark-table my-8" data-wide={table.tools.length > 3 || undefined}>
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
            {table.rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">
                  <div className="blog-cell">{row.label}</div>
                </th>
                {row.cells.map((cell, index) => (
                  <td key={table.tools[index]?.id ?? index}>
                    <div className="blog-cell">{cell}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mx-auto mt-3 max-w-[30rem] text-center text-[0.8125rem] leading-5 text-pretty text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}
