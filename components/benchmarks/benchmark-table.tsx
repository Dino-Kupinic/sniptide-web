import type { BenchmarkTable as Table } from "@/lib/benchmarks"

export function figure(cell: string) {
  const text = cell.replaceAll(",", "").replace(/\s*%$/, "")
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null
}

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

export function BenchmarkTable({
  table,
  caption,
  wide = false,
}: {
  table: Table
  caption: string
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
