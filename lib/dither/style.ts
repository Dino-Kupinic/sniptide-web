import type { DitherMatrix } from "@/lib/dither/matrices"
import { getThresholdMap } from "@/lib/dither/matrices"

/**
 * Fill variants and the dithered ramp that the logo marquee fades with.
 * Everything here is pure and server-safe.
 */

/**
 * How a shape is filled.
 * `gradient`: dense at the leading edge, thinning through dither levels.
 * `dotted`: a sparse staggered lattice of single cells.
 * `hatched`: diagonal lines one cell wide.
 * `solid`: flat colour.
 */
const FILL_VARIANTS = ["gradient", "dotted", "hatched", "solid"] as const
export type FillVariant = (typeof FILL_VARIANTS)[number]

/** The side of a shape where a gradient fill is densest. */
export type FillEdge = "top" | "bottom" | "left" | "right"

/** Write one SVG path covering the inked cells of a grid, in cell units. */
const cellsPath = (width: number, height: number, inked: (x: number, y: number) => boolean) => {
  let path = ""
  for (let y = 0; y < height; y += 1) {
    let start = -1
    for (let x = 0; x <= width; x += 1) {
      const on = x < width && inked(x, y)
      if (on && start === -1) {
        start = x
      } else if (!on && start !== -1) {
        path += `M${start} ${y}h${x - start}v1h${start - x}z`
        start = -1
      }
    }
  }
  return path
}

export interface RampOptions {
  /** Side where the ramp is densest. */
  edge: FillEdge
  /** Length of the fade in cells. */
  length: number
  /** Total length of the tile in cells, at least `length`. Past the fade it holds `to`. */
  extent?: number
  /** Coverage at the edge, 0 to 1. */
  from: number
  /** Coverage at the far end of the fade, 0 to 1. */
  to: number
  /** Threshold matrix. Default `bayer4`. */
  matrix?: DitherMatrix
}

export interface RampTile {
  /** Tile width in cells. */
  width: number
  /** Tile height in cells. */
  height: number
  path: string
}

const rampCache = new Map<string, RampTile>()

/**
 * A dithered ramp: coverage falls linearly from `from` at `edge` to `to`
 * over `length` cells, then holds. The tile is one matrix wide across the
 * ramp, and its length is rounded up to whole matrices so it lines up with
 * a plain dither of the same matrix.
 */
export const ditherRamp = ({
  edge,
  length,
  extent = length,
  from,
  to,
  matrix = "bayer4",
}: RampOptions): RampTile => {
  const key = `${edge}:${length}:${extent}:${from}:${to}:${matrix}`
  const cached = rampCache.get(key)
  if (cached !== undefined) {
    return cached
  }
  const { size, thresholds } = getThresholdMap(matrix)
  const fade = Math.max(1, Math.round(length))
  const along = Math.ceil(Math.max(fade, extent) / size) * size
  const vertical = edge === "top" || edge === "bottom"
  const width = vertical ? size : along
  const height = vertical ? along : size
  const levelAt = (index: number) => {
    const step = edge === "top" || edge === "left" ? index : along - 1 - index
    return step >= fade ? to : from + (to - from) * ((step + 0.5) / fade)
  }
  const tile: RampTile = {
    height,
    path: cellsPath(
      width,
      height,
      (x, y) => levelAt(vertical ? y : x) > (thresholds[(y % size) * size + (x % size)] ?? 1),
    ),
    width,
  }
  rampCache.set(key, tile)
  return tile
}
