import { Kbd } from "@sniptide/ui/components/kbd"
import type { MDXComponents } from "mdx/types"
import type { ComponentProps } from "react"

import { ResultsChart, ResultsTable } from "@/components/benchmarks/results"
import { CodeBlock } from "@/components/blog/code-block"
import { Comparison, ComparisonCell, FeatureGrid, InlineCta } from "@/components/blog/comparison"
import {
  Callout,
  Figure,
  File,
  Files,
  Folder,
  Param,
  Params,
  Step,
  Steps,
} from "@/components/blog/prose"
import { Tab, Tabs } from "@/components/blog/tabs"
import { ZoomImage } from "@/components/blog/zoom-image"

export const blogMdxComponents = {
  pre: (props: ComponentProps<"pre">) => <CodeBlock {...props} />,

  table: (props: ComponentProps<"table">) => (
    <div className="blog-table">
      <table {...props} />
    </div>
  ),
  th: ({ children, ...props }: ComponentProps<"th">) => (
    <th {...props}>
      <div className="blog-cell">{children}</div>
    </th>
  ),

  td: ({ children, ...props }: ComponentProps<"td">) => (
    <td {...props}>
      <div className="blog-cell">
        <ComparisonCell>{children}</ComparisonCell>
      </div>
    </td>
  ),

  img: ({ src, alt = "", title, width, height }: ComponentProps<"img">) =>
    typeof src === "string" ? (
      <span className="block">
        <span className="block overflow-hidden rounded-lg border bg-card">
          <ZoomImage
            src={src}
            alt={alt}
            width={typeof width === "number" ? width : undefined}
            height={typeof height === "number" ? height : undefined}
          />
        </span>
        {(title || alt) && (
          <span
            aria-hidden={title ? undefined : true}
            className="mx-auto mt-3 block max-w-[30rem] text-center text-[0.8125rem] leading-5 text-pretty text-muted-foreground"
          >
            {title || alt}
          </span>
        )}
      </span>
    ) : null,
  Callout,
  Comparison,
  FeatureGrid,
  InlineCta,
  Figure,
  File,
  Files,
  Folder,
  Kbd,
  Param,
  Params,
  ResultsChart,
  ResultsTable,
  Step,
  Steps,
  Tab,
  Tabs,
} satisfies MDXComponents
