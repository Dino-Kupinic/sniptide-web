export type Rgba = readonly [number, number, number, number]

export const DITHER_COLOR_NAMES = [
  "ink",
  "blue",
  "purple",
  "green",
  "pink",
  "orange",
  "red",
  "grey",
] as const

export type DitherColorName = (typeof DITHER_COLOR_NAMES)[number]

const FALLBACKS = {
  blue: "oklch(0.64 0.16 245)",
  green: "oklch(0.68 0.16 152)",
  grey: "oklch(0.6 0 0)",
  ink: "oklch(0.6 0.2 270)",
  orange: "oklch(0.72 0.16 58)",
  pink: "oklch(0.66 0.19 352)",
  purple: "oklch(0.62 0.2 302)",
  red: "oklch(0.62 0.21 26)",
} as const satisfies Record<DitherColorName, string>

const DITHER_COLORS = {
  blue: "--dither-color-blue",
  green: "--dither-color-green",
  grey: "--dither-color-grey",
  ink: "--dither-ink",
  orange: "--dither-color-orange",
  pink: "--dither-color-pink",
  purple: "--dither-color-purple",
  red: "--dither-color-red",
} as const satisfies Record<DitherColorName, `--${string}`>

export type DitherColor = DitherColorName | (string & {})

const isColorName = (value: string): value is DitherColorName => Object.hasOwn(DITHER_COLORS, value)

export const cssColor = (value: DitherColor): string => {
  if (isColorName(value)) {
    return `var(${DITHER_COLORS[value]}, ${FALLBACKS[value]})`
  }
  return value.startsWith("--") ? `var(${value})` : value
}
