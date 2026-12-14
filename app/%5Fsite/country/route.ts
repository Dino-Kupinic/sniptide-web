import { visitorCountry } from "@/lib/posthog"

export const dynamic = "force-dynamic"

export function GET(request: Request) {
  return Response.json(
    { country: visitorCountry(request.headers) },
    { headers: { "cache-control": "private, no-store" } },
  )
}
