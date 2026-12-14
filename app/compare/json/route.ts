import { competitorData } from "@/lib/compare"

export const dynamic = "force-static"

export function GET() {
  return Response.json(competitorData, {
    headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" },
  })
}
