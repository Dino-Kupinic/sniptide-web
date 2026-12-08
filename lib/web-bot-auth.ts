import { z } from "zod"

// RFC 9421 Web Bot Auth key directory (draft-meunier-http-message-signatures-directory).
// Only public Ed25519 JWKs are accepted; any object carrying a private key parameter (`d`) is
// rejected so a misconfigured secret can never be exposed.
const publicEd25519JwkSchema = z
  .object({
    kty: z.literal("OKP"),
    crv: z.literal("Ed25519"),
    x: z.string().min(1),
    kid: z.string().min(1),
    nbf: z.number().int().nonnegative(),
    exp: z.number().int().positive(),
    use: z.literal("sig").optional(),
    alg: z.literal("EdDSA").optional(),
  })
  .strict()
  .refine((key) => key.exp > key.nbf, {
    message: "JWK exp must be greater than nbf",
  })

export type PublicEd25519Jwk = z.infer<typeof publicEd25519JwkSchema>

const keyListSchema = z.array(publicEd25519JwkSchema).min(1)

export function parseWebBotAuthKeys(raw: string | undefined): PublicEd25519Jwk[] | null {
  if (!raw?.trim()) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" && parsed !== null && "keys" in parsed
      ? (parsed as { keys: unknown }).keys
      : [parsed]
  const result = keyListSchema.safeParse(list)
  return result.success ? result.data : null
}
