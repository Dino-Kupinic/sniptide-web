import { templateOgVisual } from "@/components/templates/template-visual"
import { siteUrl } from "@/lib/site"
import { getTemplates, readTemplateFiles } from "@/lib/template-source"
import { templateIndexEntry, templatesPath } from "@/lib/templates"

export const dynamic = "force-static"

export function GET() {
  const templates = getTemplates().map((template) =>
    templateIndexEntry(
      template,
      templateOgVisual(template),
      readTemplateFiles(template)[0]?.content ?? null,
    ),
  )
  return Response.json(
    { templates },
    {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
        Link: `<${siteUrl}${templatesPath}>; rel="canonical"`,
      },
    },
  )
}
