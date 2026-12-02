import { describe, expect, test } from "bun:test"
import { base58, encryptPaste } from "./privatebin-crypto"

describe("base58", () => {
  test("matches the Bitcoin alphabet, keeping leading zero bytes", () => {
    expect(base58(new Uint8Array([0, 0, 1]))).toBe("112")
    expect(base58(new TextEncoder().encode("hello"))).toBe("Cn8eVZg")
  })
})

describe("encryptPaste", () => {
  test("produces a version 2 payload whose parameters PrivateBin accepts", async () => {
    const { body, fragment } = await encryptPaste("const a = 1")
    const [spec, formatter, discussion, burn] = body.adata as [unknown[], string, number, number]
    expect(body.v).toBe(2)
    expect(Buffer.from(spec[0] as string, "base64")).toHaveLength(16)
    expect(Buffer.from(spec[1] as string, "base64")).toHaveLength(8)
    expect(spec.slice(2)).toEqual([100_000, 256, 128, "aes", "gcm", "none"])
    expect([formatter, discussion, burn]).toEqual(["syntaxhighlighting", 0, 0])
    // 11 bytes of plaintext JSON plus the 16-byte tag and the prefix.
    expect(Buffer.from(body.ct, "base64").length).toBeGreaterThan(16)
    expect(fragment.length).toBeGreaterThan(40)
  })
})
