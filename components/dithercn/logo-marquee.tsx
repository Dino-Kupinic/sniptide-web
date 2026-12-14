"use client"

import { cn } from "@sniptide/ui/lib/utils"
import type { ComponentProps, CSSProperties, RefObject } from "react"
import { useEffect, useRef, useState } from "react"

import type { DitheredLogoProps } from "@/components/dithercn/dithered-logo"
import { DitheredLogo } from "@/components/dithercn/dithered-logo"
import { useInView, usePrefersReducedMotion } from "@/lib/dither/motion"
import { ditherRamp } from "@/lib/dither/style"

export interface MarqueeLogo {
  src: string

  alt: string

  ratio?: number

  height?: number

  source?: DitheredLogoProps["source"]

  tone?: DitheredLogoProps["tone"]

  href?: string

  color?: DitheredLogoProps["color"]
}

export type MarqueeFade = "soft" | "dither" | "none"

interface MarqueeLayout {
  variant?: "marquee"

  speed?: number

  direction?: "left" | "right"

  fade?: MarqueeFade

  fadeWidth?: number
}

interface WallLayout {
  variant: "wall"
  speed?: never
  direction?: never
  fade?: never
  fadeWidth?: never
}

export type LogoLayout = MarqueeLayout | WallLayout

export type LogoMarqueeProps = Omit<ComponentProps<"div">, "children"> &
  LogoLayout &
  Pick<
    DitheredLogoProps,
    "color" | "tone" | "fill" | "outline" | "floor" | "matrix" | "cell" | "effect" | "period"
  > & {
    logos: readonly MarqueeLogo[]

    label?: string

    logoHeight?: number

    gap?: number
  }

const MAX_COPIES = 8

const EASE_SECONDS = 0.45

const FADE_CELL = 3

const COMPACT_WIDTH = 640

const COMPACT_SCALE = 0.75

const fadeMask = (fade: MarqueeFade, width: number): CSSProperties => {
  if (fade === "none") {
    return {}
  }
  if (fade === "soft") {
    const image = `linear-gradient(to right, transparent, #000 ${width}px, #000 calc(100% - ${width}px), transparent)`
    return { WebkitMaskImage: image, maskImage: image }
  }
  const length = Math.max(4, Math.round(width / FADE_CELL))
  const tile = (edge: "left" | "right") => {
    const ramp = ditherRamp({ edge, from: 1, length, to: 0 })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ramp.width} ${ramp.height}" shape-rendering="crispEdges"><path d="${ramp.path}"/></svg>`
    return {
      image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
      size: `${ramp.width * FADE_CELL}px ${ramp.height * FADE_CELL}px`,
    }
  }

  const left = tile("right")
  const right = tile("left")
  const span = Number.parseFloat(left.size)
  const image = `${left.image}, ${right.image}, linear-gradient(#000, #000)`
  const size = `${left.size}, ${right.size}, calc(100% - ${span * 2}px) 100%`
  const position = "left top, right top, center"
  const repeat = "repeat-y, repeat-y, no-repeat"
  return {
    WebkitMaskImage: image,
    WebkitMaskPosition: position,
    WebkitMaskRepeat: repeat,
    WebkitMaskSize: size,
    maskImage: image,
    maskPosition: position,
    maskRepeat: repeat,
    maskSize: size,
  }
}

const logoSize = (
  logo: MarqueeLogo,
  height: number,
  scale: number,
  fluid: boolean,
): CSSProperties => {
  const base = logo.height ?? height
  if (fluid) {
    const tall = `calc(${base}px * var(--logo-scale))`
    return {
      height: tall,
      width: logo.ratio ? `calc(${base * logo.ratio}px * var(--logo-scale))` : undefined,
    }
  }
  const tall = logo.height === undefined ? height : logo.height * scale
  return { height: tall, width: logo.ratio ? tall * logo.ratio : undefined }
}

const LogoItem = ({
  logo,
  height,
  scale = 1,
  fluid = false,
  hidden,
  phase,
  logoProps,
}: {
  logo: MarqueeLogo
  height: number

  scale?: number

  fluid?: boolean
  hidden: boolean
  phase: number
  logoProps: Omit<DitheredLogoProps, "src" | "alt">
}) => {
  const mark = (
    <DitheredLogo
      {...logoProps}
      color={logo.color ?? logoProps.color}
      phase={phase}
      lazy={false}
      source={logo.source}
      tone={logo.tone ?? logoProps.tone}
      src={logo.src}
      alt={hidden || logo.href ? "" : logo.alt}
      ratio={logo.ratio}
      className="max-w-full"
      style={logoSize(logo, height, scale, fluid)}
    />
  )
  if (!logo.href) {
    return mark
  }
  return (
    <a
      href={logo.href}
      aria-label={`${logo.alt} (opens in a new tab)`}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={hidden ? -1 : undefined}
      className="focus-visible:ring-ring flex max-w-full items-center rounded-sm opacity-100 outline-none dark:opacity-80 focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
    >
      {mark}
    </a>
  )
}

const useRowSize = (
  moving: boolean,
  rootRef: RefObject<HTMLElement | null>,
  groupRef: RefObject<HTMLElement | null>,
) => {
  const [size, setSize] = useState({ group: 0, root: 0 })
  useEffect(() => {
    const root = rootRef.current
    const group = groupRef.current
    if (!root) {
      return
    }
    const measure = () => {
      const next = {
        group: moving && group ? Math.round(group.getBoundingClientRect().width * 64) / 64 : 0,
        root: Math.round(root.getBoundingClientRect().width * 64) / 64,
      }
      setSize((current) =>
        current.group === next.group && current.root === next.root ? current : next,
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    if (moving && group) {
      observer.observe(group)
    }
    return () => observer.disconnect()
  }, [moving, rootRef, groupRef])
  return size
}

const useCoasting = ({
  trackRef,
  distance,
  speed,
  reverse,
  held,
  enabled,
}: {
  trackRef: RefObject<HTMLElement | null>
  distance: number
  speed: number
  reverse: boolean
  held: boolean
  enabled: boolean
}) => {
  const animationRef = useRef<Animation | null>(null)
  const heldRef = useRef(held)
  const phaseRef = useRef(0)

  useEffect(() => {
    const track = trackRef.current
    if (!(enabled && track && distance > 0 && speed > 0)) {
      return
    }
    const far = `translateX(${-distance}px)`
    const near = "translateX(0)"
    const duration = (distance / speed) * 1000
    const animation = track.animate(
      [{ transform: reverse ? far : near }, { transform: reverse ? near : far }],
      {
        duration,
        easing: "linear",
        iterations: Number.POSITIVE_INFINITY,
      },
    )
    animation.currentTime = phaseRef.current * duration
    animation.updatePlaybackRate(heldRef.current ? 0 : 1)
    animationRef.current = animation
    return () => {
      if (typeof animation.currentTime === "number") {
        phaseRef.current = (animation.currentTime / duration) % 1
      }
      animation.cancel()
      animationRef.current = null
    }
  }, [enabled, trackRef, distance, speed, reverse])

  useEffect(() => {
    heldRef.current = held
    const animation = animationRef.current
    if (!animation) {
      return
    }
    const target = held ? 0 : 1
    let frame = 0
    let last = performance.now()
    let rate = animation.playbackRate
    const step = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      const next = rate + (target - rate) * Math.min(1, (delta / EASE_SECONDS) * 4)
      rate = Math.abs(next - target) < 0.01 ? target : next
      animation.updatePlaybackRate(rate)
      if (rate !== target) {
        frame = requestAnimationFrame(step)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [held])
}

const StillRow = ({
  logos,
  label,
  gap,
  logoHeight,
  logoProps,
  className,
  rootRef,
  rest,
}: {
  logos: readonly MarqueeLogo[]
  label: string
  gap: number
  logoHeight: number
  logoProps: Omit<DitheredLogoProps, "src" | "alt">
  className: string | undefined
  rootRef: RefObject<HTMLDivElement | null>
  rest: ComponentProps<"div">
}) => (
  <div {...rest} ref={rootRef} className={cn("w-full", className)}>
    <ul
      aria-label={label}
      className="flex flex-wrap items-center justify-center"
      style={{ columnGap: gap, rowGap: gap / 2 }}
    >
      {logos.map((logo, index) => (
        <li key={logo.src}>
          <LogoItem
            logo={logo}
            height={logoHeight}
            hidden={false}
            phase={index / Math.max(1, logos.length)}
            logoProps={logoProps}
          />
        </li>
      ))}
    </ul>
  </div>
)

const Wall = ({
  logos,
  label,
  logoHeight,
  logoProps,
  className,
  rootRef,
  rest,
}: {
  logos: readonly MarqueeLogo[]
  label: string
  logoHeight: number
  logoProps: Omit<DitheredLogoProps, "src" | "alt">
  className: string | undefined
  rootRef: RefObject<HTMLDivElement | null>
  rest: ComponentProps<"div">
}) => (
  <div {...rest} ref={rootRef} className={cn("@container w-full", className)}>
    <ul aria-label={label} className="grid grid-cols-2 border-t border-l @2xl:grid-cols-4">
      {logos.map((logo, index) => (
        <li
          key={logo.src}
          className="flex min-w-0 items-center justify-center border-r border-b px-4 py-9 sm:px-6"
        >
          <LogoItem
            logo={logo}
            height={logoHeight}
            hidden={false}
            phase={index / Math.max(1, logos.length)}
            logoProps={logoProps}
          />
        </li>
      ))}
    </ul>
  </div>
)

export const LogoMarquee = (props: LogoMarqueeProps) => {
  const {
    logos,
    label = "Logos",
    logoHeight = 28,
    gap = 64,
    color,
    tone,
    fill,
    outline,
    floor,
    matrix,
    cell,
    effect,
    period,
    variant: _variant,
    speed: _speed,
    direction: _direction,
    fade: _fade,
    fadeWidth: _fadeWidth,
    className,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLUListElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const inView = useInView(rootRef)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  const isWall = props.variant === "wall"
  const layout: MarqueeLayout = props.variant === "wall" ? {} : props
  const moving = !(isWall || reducedMotion)
  const size = useRowSize(moving, rootRef, groupRef)

  const compact = size.root > 0 && size.root < COMPACT_WIDTH
  const rowGap = compact ? gap / 2 : gap
  const rowHeight = compact ? Math.round(logoHeight * COMPACT_SCALE) : logoHeight
  const fadeWidth = compact ? Math.min(48, layout.fadeWidth ?? 96) : (layout.fadeWidth ?? 96)
  const logoProps = {
    cell,
    color,
    effect,
    fill,
    floor,
    matrix,
    outline,
    period,
    tone,
  }

  useCoasting({
    distance: size.group,
    enabled: moving,
    held: hovered || focused || !inView,
    reverse: layout.direction === "right",
    speed: (layout.speed ?? 32) * (compact ? 1.25 : 1),
    trackRef,
  })

  if (isWall) {
    return (
      <Wall
        logos={logos}
        label={label}
        logoHeight={logoHeight}
        logoProps={logoProps}
        className={className}
        rootRef={rootRef}
        rest={rest}
      />
    )
  }
  if (!moving) {
    return (
      <StillRow
        logos={logos}
        label={label}
        gap={rowGap}
        logoHeight={rowHeight}
        logoProps={logoProps}
        className={className}
        rootRef={rootRef}
        rest={rest}
      />
    )
  }

  const copies =
    size.group > 0 ? Math.min(MAX_COPIES, Math.max(2, Math.ceil(size.root / size.group) + 1)) : 2

  return (
    <div
      role="region"
      aria-label={label}
      {...rest}
      ref={rootRef}
      className={cn("@container relative w-full", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (event.pointerType !== "touch") {
          setHovered(true)
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        setHovered(false)
      }}
      onFocus={(event) => {
        onFocus?.(event)

        if (event.target.matches(":focus-visible")) {
          setFocused(true)
        }
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false)
        }
      }}
    >
      <div
        className="overflow-hidden py-2 [--logo-scale:1] [--row-gap:var(--row-gap-wide)] [contain:inline-size] [transform:translateZ(0)] @max-[639px]:[--logo-scale:0.75] @max-[639px]:[--row-gap:var(--row-gap-narrow)]"
        style={
          {
            ...fadeMask(layout.fade ?? "soft", fadeWidth),
            "--row-gap-narrow": `${gap / 2}px`,
            "--row-gap-wide": `${gap}px`,
          } as CSSProperties
        }
      >
        <div ref={trackRef} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, copy) => (
            <ul
              key={copy}
              ref={copy === 0 ? groupRef : undefined}
              aria-label={copy === 0 ? label : undefined}
              aria-hidden={copy === 0 ? undefined : true}
              className="flex shrink-0 items-center"
              style={{ columnGap: "var(--row-gap)", paddingRight: "var(--row-gap)" }}
            >
              {logos.map((logo, index) => (
                <li key={logo.src} className="flex shrink-0 items-center">
                  <LogoItem
                    logo={logo}
                    height={logoHeight}
                    fluid
                    hidden={copy !== 0}
                    phase={index / Math.max(1, logos.length)}
                    logoProps={logoProps}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}
