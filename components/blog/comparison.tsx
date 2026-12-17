import { CheckIcon, MinusIcon } from "lucide-react"
import type { ReactNode } from "react"

import { primaryButton, secondaryButton } from "@/components/blog/buttons"

export function Comparison({
  highlight,
  caption,
  children,
}: {
  highlight?: number
  caption?: ReactNode
  children: ReactNode
}) {
  return (
    <figure
      className="blog-comparison lg:-me-12 lg:-ms-16"
      data-highlight={highlight ? highlight + 1 : undefined}
    >
      {children}
      {caption && (
        <figcaption className="mx-auto mt-3 max-w-[30rem] text-center text-[0.8125rem] leading-5 text-pretty text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

export function ComparisonCell({ children }: { children: ReactNode }) {
  if (children === "✓") {
    return (
      <span className="blog-mark-yes">
        <CheckIcon aria-hidden="true" className="size-4" strokeWidth={2.5} />
        <span className="sr-only">Yes</span>
      </span>
    )
  }
  if (children === "–" || children === "—") {
    return (
      <span className="blog-mark-no">
        <MinusIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">No or not documented</span>
      </span>
    )
  }
  if (children === "?") {
    return (
      <span className="blog-mark-unknown">
        <span aria-hidden="true">?</span>
        <span className="sr-only">Not documented</span>
      </span>
    )
  }
  if (typeof children === "string" && children.startsWith("~")) {
    return (
      <span className="blog-mark-partial">
        <span aria-hidden="true" className="blog-mark-dot" />
        <span>
          <span className="sr-only">Partly: </span>
          {children.slice(1)}
        </span>
      </span>
    )
  }
  return children
}

export function FeatureGrid({ children }: { children: ReactNode }) {
  return <div className="blog-feature-grid lg:-me-12 lg:-ms-16">{children}</div>
}

export function InlineCta({
  title,
  description,
  href,
  label,
  secondaryHref,
  secondaryLabel,
}: {
  title: string
  description: string
  href: string
  label: string
  secondaryHref?: string
  secondaryLabel?: string
}) {
  return (
    <aside
      data-cta-location="blog-inline"
      className="not-prose relative my-8 overflow-hidden rounded-lg border bg-card px-5 py-5 md:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,color-mix(in_oklab,var(--link)_14%,transparent),transparent_55%)]"
      />
      <div className="relative flex flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-heading text-lg leading-6 font-medium tracking-[-0.02em]">{title}</p>
          <p className="text-[0.9375rem] leading-6 text-pretty text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={href} className={primaryButton}>
            {label}
          </a>
          {secondaryHref && secondaryLabel && (
            <a href={secondaryHref} className={secondaryButton}>
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </aside>
  )
}
