import { cn } from "@sniptide/ui/lib/utils"
import { SquarePenIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import { primaryButton } from "@/components/blog/buttons"
import { templateLogoArtwork } from "@/components/templates/template-visual"
import {
  templateCategories,
  templateEditorUrl,
  templateIconPath,
  type TemplateLogo,
  type TemplateMeta,
  templatePath,
} from "@/lib/templates"

export type TemplateCardData = Pick<
  TemplateMeta,
  "name" | "title" | "description" | "category" | "department" | "files" | "logo" | "icon" | "mark"
> & {
  preview: ReactNode
}

const logoHeight = 26

function Logo({ logo }: { logo: TemplateLogo }) {
  const artwork = templateLogoArtwork(logo)
  if (!artwork) return null

  const style: CSSProperties = {
    width: logoHeight * artwork.ratio,
    height: logoHeight,
    maskImage: `url(${artwork.src})`,
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
  }
  return <span aria-hidden="true" className="block max-w-full bg-foreground" style={style} />
}

function TemplateCard({ template }: { template: TemplateCardData }) {
  const [first, ...rest] = template.files
  return (
    <li className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-background">
      <div className="relative flex h-44 items-center justify-center overflow-hidden border-b bg-sidebar">
        <div className="absolute inset-0 opacity-50 blur-[3px] select-none">{template.preview}</div>
        <div className="relative flex h-14 max-w-[80%] min-w-0 items-center gap-2.5 rounded-lg border bg-background px-5">
          {template.logo ? (
            <Logo logo={template.logo} />
          ) : (
            <>
              {template.icon && (
                <img
                  src={templateIconPath(template.icon)}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 shrink-0"
                />
              )}
              <span className="truncate font-heading text-xl/7 font-bold tracking-[-0.02em]">
                {template.mark ?? first?.split("/").pop()}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <span className="text-[13px] leading-[18px] text-muted-foreground">
          {templateCategories[template.category]}
        </span>
        <a
          href={templatePath(template.name)}
          className="mt-1.5 line-clamp-2 font-heading text-xl/7 font-bold tracking-[-0.02em] text-balance [overflow-wrap:anywhere] outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-link"
        >
          {template.title}
        </a>
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-pretty text-muted-foreground">
          {template.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="min-w-0 truncate text-[13px] leading-[18px] text-muted-foreground tabular-nums">
            {rest.length === 0 ? "1 file" : `${rest.length + 1} files`}
          </span>
          <a
            href={templateEditorUrl(template.name)}
            className={cn(primaryButton, "relative z-10 shrink-0")}
            aria-label={`Use the ${template.title}`}
          >
            <SquarePenIcon aria-hidden="true" className="size-4" />
            Use template
          </a>
        </div>
      </div>
    </li>
  )
}

export function TemplateGrid({
  templates,
  columns = 3,
}: {
  templates: TemplateCardData[]
  columns?: 2 | 3
}) {
  return (
    <ul className={cn("grid gap-4 md:grid-cols-2", columns === 3 && "xl:grid-cols-3")}>
      {templates.map((template) => (
        <TemplateCard key={template.name} template={template} />
      ))}
    </ul>
  )
}
