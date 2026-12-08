import { parseWebBotAuthKeys } from "@/lib/web-bot-auth"

export const dynamic = "force-dynamic"

export function GET() {
  const keys = parseWebBotAuthKeys(process.env.WEB_BOT_AUTH_KEYS)
  if (!keys) {
    return new Response("Not Found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    })
  }
  return new Response(JSON.stringify({ keys }), {
    headers: {
      "Content-Type": "application/http-message-signatures-directory+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
