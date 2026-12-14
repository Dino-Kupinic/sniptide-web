"use client"

import type { RefObject } from "react"
import { useEffect, useState } from "react"

import type { DitherColor, Rgba } from "@/lib/dither/tokens"
import { cssColor } from "@/lib/dither/tokens"

const DEFAULT_CELL = 3

let probe: CanvasRenderingContext2D | null = null

const getProbe = () => {
  if (!probe) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    probe = canvas.getContext("2d", { willReadFrequently: true })
  }
  return probe
}

const resolveColor = (value: DitherColor, el?: Element | null): Rgba => {
  const host = el ?? document.documentElement
  const span = document.createElement("span")
  span.style.color = cssColor(value)
  span.style.display = "none"
  host.append(span)
  const { color } = getComputedStyle(span)
  span.remove()

  const context = getProbe()
  if (!context) {
    return [0, 0, 0, 1]
  }
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255, a / 255]
}

export const readDitherCell = (el?: Element | null): number => {
  const host = el ?? document.documentElement
  const value = Number.parseFloat(getComputedStyle(host).getPropertyValue("--dither-cell"))
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_CELL
}

const themeListeners = new Set<() => void>()
let themeObserver: MutationObserver | null = null

const subscribeToTheme = (listener: () => void): (() => void) => {
  themeListeners.add(listener)
  if (!themeObserver) {
    themeObserver = new MutationObserver(() => {
      for (const notify of themeListeners) {
        notify()
      }
    })
    themeObserver.observe(document.documentElement, {
      attributeFilter: ["class", "style", "data-theme"],
      attributes: true,
    })
  }
  return () => {
    themeListeners.delete(listener)
    if (themeListeners.size === 0) {
      themeObserver?.disconnect()
      themeObserver = null
    }
  }
}

const DEFAULT_NAMES = ["--dither-ink", "--dither-paper"] as const

type ResolvedColors<Names extends readonly DitherColor[]> = {
  readonly [Index in keyof Names]: Rgba
}

export function useDitherColors(
  el?: RefObject<Element | null>,
): ResolvedColors<typeof DEFAULT_NAMES> | null
export function useDitherColors<const Names extends readonly DitherColor[]>(
  el: RefObject<Element | null> | undefined,
  names: Names,
): ResolvedColors<Names> | null
export function useDitherColors(
  el?: RefObject<Element | null>,
  names: readonly DitherColor[] = DEFAULT_NAMES,
): readonly Rgba[] | null {
  const [colors, setColors] = useState<readonly Rgba[] | null>(null)
  const key = names.join("|")

  useEffect(() => {
    const list = key === "" ? [] : key.split("|")
    const read = () => setColors(list.map((name) => resolveColor(name, el?.current)))
    read()
    return subscribeToTheme(read)
  }, [el, key])

  return colors
}
