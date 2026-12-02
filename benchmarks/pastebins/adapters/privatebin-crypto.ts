// PrivateBin stores only ciphertext, so a client encrypts before it posts. This follows PrivateBin's
// format version 2: a random 32-byte key, PBKDF2-SHA256 with 100,000 iterations, AES-256-GCM with
// the JSON-encoded parameters as additional data, and the key in the URL fragment as Base58. The
// browser decrypts with the same parameters, so a page that shows the code proves the format.

const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

export function base58(bytes: Uint8Array) {
  let value = 0n
  for (const byte of bytes) value = value * 256n + BigInt(byte)
  let out = ""
  while (value > 0n) {
    out = BASE58[Number(value % 58n)] + out
    value /= 58n
  }
  for (const byte of bytes) {
    if (byte !== 0) break
    out = `1${out}`
  }
  return out
}

const b64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64")

export async function encryptPaste(text: string, formatter = "syntaxhighlighting") {
  const key = crypto.getRandomValues(new Uint8Array(32))
  const iv = crypto.getRandomValues(new Uint8Array(16))
  const salt = crypto.getRandomValues(new Uint8Array(8))
  const spec = [b64(iv), b64(salt), 100_000, 256, 128, "aes", "gcm", "none"]
  // [cipher parameters, formatter, open discussion, burn after reading]
  const adata = [spec, formatter, 0, 0]

  const base = await crypto.subtle.importKey("raw", key, "PBKDF2", false, ["deriveKey"])
  const aes = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  )
  const plaintext = new TextEncoder().encode(JSON.stringify({ paste: text }))
  const ciphertext = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: new TextEncoder().encode(JSON.stringify(adata)),
      tagLength: 128,
    },
    aes,
    plaintext,
  )
  return {
    body: { v: 2, adata, ct: b64(new Uint8Array(ciphertext)), meta: { expire: "1week" } },
    fragment: base58(key),
  }
}
