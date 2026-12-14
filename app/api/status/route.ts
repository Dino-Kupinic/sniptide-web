import { getStatusReport } from "@/lib/app-status"

export async function GET() {
  const report = await getStatusReport()
  return Response.json(report, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=60" },
  })
}
