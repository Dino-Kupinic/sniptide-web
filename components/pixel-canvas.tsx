"use client"

import { cn } from "@sniptide/ui/lib/utils"
import { useEffect, useRef } from "react"

import { drawGrain, drawHorizon } from "@/lib/motion"
import { observeResize } from "@/lib/resize-observer"

type Kind = "horizon" | "grain"

export function PixelCanvas({ kind, className }: { kind: Kind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const off = document.createElement("canvas")
    const offCtx = off.getContext("2d")
    if (!offCtx) return

    let image: ImageData | null = null
    let width = 0
    let height = 0
    let cell = 4
    let visible = true
    let frame = 0
    const start = performance.now()

    function render(now: number) {
      if (!ctx || !offCtx || width === 0) return
      const mobile = width < 640
      cell = kind === "grain" ? 5 : mobile ? 3 : 4
      const W = Math.ceil(width / cell)
      const H = Math.ceil(height / cell)
      if (!image || image.width !== W || image.height !== H) {
        off.width = W
        off.height = H
        image = offCtx.createImageData(W, H)
      }

      const t = reduce ? 6 : (now - start) / 1000 + 6
      if (kind === "horizon") {
        const night = document.documentElement.classList.contains("dark")
        drawHorizon(image, t, night ? "night" : "day", mobile)
      } else {
        drawGrain(image, t)
      }
      offCtx.putImageData(image, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(off, 0, 0, W * cell, H * cell)
    }

    function resize() {
      if (!canvas || !ctx) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr))
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr))
      if (
        canvas.width === pixelWidth &&
        canvas.height === pixelHeight &&
        width === rect.width &&
        height === rect.height
      ) {
        return
      }
      width = rect.width
      height = rect.height
      canvas.width = pixelWidth
      canvas.height = pixelHeight
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      render(performance.now())
    }

    function loop(now: number) {
      if (visible) render(now)
      frame = requestAnimationFrame(loop)
    }

    const stopResize = observeResize(canvas, resize)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
    })
    visibility.observe(canvas)

    const theme = new MutationObserver(() => render(performance.now()))
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    resize()
    if (!reduce) frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      stopResize()
      visibility.disconnect()
      theme.disconnect()
    }
  }, [kind])

  return (
    <div aria-hidden="true" className={cn("pointer-events-none", className)}>
      <canvas ref={ref} className="block size-full [image-rendering:pixelated]" />
    </div>
  )
}
