import type { DitherMatrix } from "@/lib/dither/matrices"
import { getThresholdMap } from "@/lib/dither/matrices"

const FILL_VARIANTS = ["gradient", "dotted", "hatched", "solid"] as const
export type FillVariant = (typeof FILL_VARIANTS)[number]

export type FillEdge = "top" | "bottom" | "left" | "right"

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
  edge: FillEdge

  length: number

  extent?: number

  from: number

  to: number

  matrix?: DitherMatrix
}

export interface RampTile {
  width: number

  height: number
  path: string
}

const rampCache = new Map<string, RampTile>()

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
