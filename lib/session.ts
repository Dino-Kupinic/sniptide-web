import { app } from "./links"

const SESSION_COOKIES = new Set(["better-auth.session_token", "__Secure-better-auth.session_token"])

export async function hasAppSession(cookies: { name: string; value: string }[]): Promise<boolean> {
  const cookie = cookies
    .filter(({ name, value }) => SESSION_COOKIES.has(name) && value)
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ")
  if (!cookie) return false

  try {
    const response = await fetch(app("/api/auth/get-session"), {
      headers: { cookie },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return false

    const data: unknown = await response.json()
    if (typeof data !== "object" || data === null) return false
    const record = data as {
      user?: { id?: unknown } | null
      session?: { expiresAt?: unknown } | null
    }
    return (
      typeof record.user?.id === "string" &&
      record.user.id.length > 0 &&
      typeof record.session?.expiresAt === "string" &&
      Date.parse(record.session.expiresAt) > Date.now()
    )
  } catch {
    return false
  }
}
